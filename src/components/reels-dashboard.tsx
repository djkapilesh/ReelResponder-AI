'use client';

import { useState, useEffect } from 'react';
import type { Reel, AutomationRule } from '@/lib/types';
import ReelCard from './reel-card';
import AutomationModal from './automation-modal';
import { Skeleton } from './ui/skeleton';

export default function ReelsDashboard() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReel, setSelectedReel] = useState<Reel | null>(null);

  // In a real app, rules would be fetched from a database.
  // Here we use local state to simulate this.
  const [allRules, setAllRules] = useState<Record<string, AutomationRule[]>>({});

  useEffect(() => {
    async function fetchReels() {
      try {
        const response = await fetch('/api/reels');
        if (!response.ok) {
          throw new Error('Failed to fetch reels.');
        }
        const data = await response.json();
        setReels(data);
      } catch (e) {
        if (e instanceof Error) {
            setError(e.message);
        } else {
            setError('An unknown error occurred.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchReels();
  }, []);

  const handleManageClick = (reel: Reel) => {
    setSelectedReel(reel);
  };

  const handleCloseModal = () => {
    setSelectedReel(null);
  };

  const handleSaveRules = (reelId: string, rules: AutomationRule[]) => {
    setAllRules(prev => ({ ...prev, [reelId]: rules }));
  };

  if (error) {
    return <div className="text-center text-destructive">{error}</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold font-headline mb-6">Your Reels</h2>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[400px] w-full rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {reels.map(reel => (
            <ReelCard
              key={reel.id}
              reel={reel}
              rules={allRules[reel.id] || []}
              onManageClick={() => handleManageClick(reel)}
            />
          ))}
        </div>
      )}
      {selectedReel && (
        <AutomationModal
          reel={selectedReel}
          initialRules={allRules[selectedReel.id] || []}
          isOpen={!!selectedReel}
          onClose={handleCloseModal}
          onSave={handleSaveRules}
        />
      )}
    </div>
  );
}
