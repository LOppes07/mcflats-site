export type Apt = {
  id: string;
  name: string;
  hood: 'ipanema' | 'leblon';
  bd: number;
  ba: number;
  guests: number;
  price: number;
  rating: number;
  reviews: number;
  tag: string;
  imgs: string[];
  description?: string;
  amenities?: string[];
  featured?: boolean;
  min_nights?: number;
  lat?: number | null;
  lng?: number | null;
  stays_code?: string; // código do apartamento no motor de reservas da Stays (ex.: BK01H)
};
