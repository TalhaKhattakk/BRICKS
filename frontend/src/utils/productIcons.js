import { Box, Flame, Layers, ShieldCheck, Home, Leaf } from 'lucide-react';

// The icons a product can use. Importing the whole icon library would add over 500 kB.
export const PRODUCT_ICONS = { Box, Flame, Layers, ShieldCheck, Home, Leaf };
export const iconFor = (name) => PRODUCT_ICONS[name] || Box;
