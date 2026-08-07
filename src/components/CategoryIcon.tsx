import React from 'react';
import {
  Home,
  ShoppingCart,
  Zap,
  Car,
  HeartPulse,
  GraduationCap,
  UtensilsCrossed,
  ShoppingBag,
  DollarSign,
  MoreHorizontal,
  Briefcase,
  Gift,
  Film,
  Wifi,
  Wrench,
  LucideProps,
} from 'lucide-react';

interface CategoryIconProps extends LucideProps {
  name: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, ...props }) => {
  switch (name) {
    case 'Home':
      return <Home {...props} />;
    case 'ShoppingCart':
      return <ShoppingCart {...props} />;
    case 'Zap':
      return <Zap {...props} />;
    case 'Car':
      return <Car {...props} />;
    case 'HeartPulse':
      return <HeartPulse {...props} />;
    case 'GraduationCap':
      return <GraduationCap {...props} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed {...props} />;
    case 'ShoppingBag':
      return <ShoppingBag {...props} />;
    case 'DollarSign':
      return <DollarSign {...props} />;
    case 'Briefcase':
      return <Briefcase {...props} />;
    case 'Gift':
      return <Gift {...props} />;
    case 'Film':
      return <Film {...props} />;
    case 'Wifi':
      return <Wifi {...props} />;
    case 'Wrench':
      return <Wrench {...props} />;
    case 'MoreHorizontal':
    default:
      return <MoreHorizontal {...props} />;
  }
};
