'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAuthStore } from '../../store/authStore';
import { useCategoriesStore, Category } from '../../store/categoriesStore';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Trash2, Plus, GripVertical } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { categories, fetchCategories, createCategory, deleteCategory, isLoading } = useCategoriesStore();
  
  const [name, setName] = React.useState('');
  const [icon, setIcon] = React.useState('📂');
  const [description, setDescription] = React.useState('');
  const [colorHex, setColorHex] = React.useState('#FDECEF');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated, fetchCategories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsSubmitting(true);
    try {
      await createCategory({ name, icon, description, colorHex });
      setName('');
      setIcon('📂');
      setDescription('');
      setColorHex('#FDECEF');
    } catch (error) {
      alert('Failed to create category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? Habits in this category will become uncategorized.')) return;
    await deleteCategory(id);
  };

  if (authLoading || isLoading) return null;

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Manage Categories</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Organize your habits for better tracking and insights.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Category Form */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-rose-100 dark:border-gray-800 shadow-xl">
            <form onSubmit={handleCreate}>
              <CardHeader>
                <CardTitle className="text-lg">Create Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category Name</label>
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="e.g. Health & Fitness" 
                    required 
                    maxLength={30}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Icon (Emoji)</label>
                    <Input 
                      value={icon} 
                      onChange={(e) => setIcon(e.target.value)} 
                      maxLength={2}
                      className="text-center text-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Color (Hex)</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={colorHex} 
                        onChange={(e) => setColorHex(e.target.value)}
                        className="h-10 w-10 p-1 rounded-md cursor-pointer border border-gray-200"
                      />
                      <Input 
                        value={colorHex} 
                        onChange={(e) => setColorHex(e.target.value)} 
                        maxLength={7}
                        className="flex-1 font-mono text-xs uppercase"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="flex min-h-[60px] w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    placeholder="Optional description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={100}
                  />
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <Button type="submit" className="w-full gap-2" disabled={isSubmitting || !name.trim()}>
                  <Plus size={16} /> Add Category
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        {/* Existing Categories List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold mb-4 px-1">Your Categories</h2>
          {categories.length === 0 ? (
            <div className="bg-[var(--card)] border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-12 text-center text-gray-500">
              No custom categories yet. Create one on the left!
            </div>
          ) : (
            categories.map((category) => (
              <div 
                key={category._id} 
                className="flex items-center justify-between p-4 bg-[var(--card)] border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center gap-4">
                  <div className="cursor-grab hover:text-[var(--accent)] text-gray-400">
                    <GripVertical size={20} />
                  </div>
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/50 dark:border-white/10"
                    style={{ backgroundColor: category.colorHex || '#FDECEF' }}
                  >
                    {category.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{category.name}</h3>
                    {category.description && (
                      <p className="text-sm text-gray-500">{category.description}</p>
                    )}
                  </div>
                </div>
                
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDelete(category._id)}
                  title="Delete category"
                >
                  <Trash2 size={18} />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </PageContainer>
  );
}
