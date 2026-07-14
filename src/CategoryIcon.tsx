// ============================================
// NeuroSpend — Category Icon Component (Lucide)
// ============================================

import React from 'react';
import {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Receipt,
  HeartPulse,
  GraduationCap,
  Plane,
  Film,
  Package,
} from 'lucide-react';
import type { CategoryType } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CATEGORY_LUCIDE_ICONS: Record<CategoryType, React.FC<any>> = {
  food: UtensilsCrossed,
  transport: Car,
  shopping: ShoppingBag,
  bills: Receipt,
  health: HeartPulse,
  education: GraduationCap,
  travel: Plane,
  entertainment: Film,
  other: Package,
};

interface CategoryIconProps {
  category: CategoryType;
  size?: number;
  containerSize?: number;
  borderRadius?: number;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 16,
  containerSize = 40,
  borderRadius = 12,
}) => {
  const Icon = CATEGORY_LUCIDE_ICONS[category];

  return (
    <div
      className={`cat-icon-container cat-icon-${category}`}
      style={{ width: containerSize, height: containerSize, borderRadius }}
    >
      <Icon size={size} strokeWidth={1.75} />
    </div>
  );
};

export default CategoryIcon;
