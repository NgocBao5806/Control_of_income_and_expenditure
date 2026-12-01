import {
  Bank,
  Briefcase,
  Car,
  Coffee,
  CreditCard,
  DeviceMobile,
  DotsThreeCircle,
  ForkKnife,
  GameController,
  Gift,
  GraduationCap,
  Heartbeat,
  House,
  Money,
  PiggyBank,
  Receipt,
  ShoppingBag,
  TrendUp,
  Wallet,
} from '@phosphor-icons/react';

const ICON_MAP = {
  wallet: Wallet,
  money: Money,
  bank: Bank,
  'device-mobile': DeviceMobile,
  'credit-card': CreditCard,
  'piggy-bank': PiggyBank,
  'fork-knife': ForkKnife,
  coffee: Coffee,
  car: Car,
  house: House,
  receipt: Receipt,
  'shopping-bag': ShoppingBag,
  'game-controller': GameController,
  heartbeat: Heartbeat,
  'graduation-cap': GraduationCap,
  briefcase: Briefcase,
  gift: Gift,
  'trend-up': TrendUp,
  'dots-three-circle': DotsThreeCircle,
};

export function DynamicIcon({ name, size = 20, weight = 'duotone', className = '' }) {
  const IconComponent = ICON_MAP[name] || DotsThreeCircle;
  return <IconComponent size={size} weight={weight} className={className} aria-hidden="true" />;
}
