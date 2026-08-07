import * as React from 'react';
import { useCategoriesStore } from '../../store/categoriesStore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../common/Card';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

interface HabitFormProps {
  initialData?: any;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export const HabitForm = ({ initialData, onSubmit, onCancel, isLoading }: HabitFormProps) => {
  const { categories, fetchCategories } = useCategoriesStore();
  const [title, setTitle] = React.useState(initialData?.title || '');
  const [categoryId, setCategoryId] = React.useState(initialData?.categoryId || '');
  const [icon, setIcon] = React.useState(initialData?.icon || '✨');
  const [targetFrequency, setTargetFrequency] = React.useState(initialData?.targetFrequency || 'daily');
  const [notes, setNotes] = React.useState(initialData?.notes || '');

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCat = categories.find(c => c._id === categoryId);
    
    await onSubmit({
      title,
      categoryId: selectedCat?._id,
      categoryName: selectedCat?.name,
      categoryColor: selectedCat?.colorHex,
      icon,
      emoji: icon,
      targetFrequency,
      notes,
    });
  };

  return (
    <Card className="w-full max-w-lg mx-auto border-pink-100 dark:border-gray-800 shadow-xl">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>{initialData ? 'Edit Habit' : 'Create New Habit'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Habit Title</label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g. Morning Meditation" 
              required 
              maxLength={50}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Icon / Emoji</label>
              <Input 
                value={icon} 
                onChange={(e) => setIcon(e.target.value)} 
                placeholder="✨" 
                maxLength={2}
                className="text-center text-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Frequency</label>
              <select 
                className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                value={targetFrequency}
                onChange={(e) => setTargetFrequency(e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <select 
              className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">No Category (Default)</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Notes (Optional)</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              placeholder="Why is this habit important?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading || !title.trim()}>
            {isLoading ? 'Saving...' : (initialData ? 'Update Habit' : 'Create Habit')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
