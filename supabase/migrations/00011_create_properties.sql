-- Properties / Listings table
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  pincode TEXT,
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'villa', 'plot', 'office', 'shop', 'warehouse', 'penthouse', 'farmhouse', 'other')),
  listing_type TEXT NOT NULL CHECK (listing_type IN ('rent', 'sale')),
  price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  area_sqft NUMERIC(10, 2),
  bedrooms INTEGER,
  bathrooms INTEGER,
  furnishing TEXT CHECK (furnishing IN ('furnished', 'semi-furnished', 'unfurnished')),
  amenities TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'under_negotiation', 'sold', 'rented', 'inactive')),
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  listed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_properties_status ON public.properties(status);
CREATE INDEX idx_properties_listing_type ON public.properties(listing_type);
CREATE INDEX idx_properties_property_type ON public.properties(property_type);
CREATE INDEX idx_properties_city ON public.properties(city);
CREATE INDEX idx_properties_price ON public.properties(price);
CREATE INDEX idx_properties_listed_by ON public.properties(listed_by);

CREATE TRIGGER set_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on properties" ON public.properties
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Agents can view all properties" ON public.properties
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'agent')
  );

CREATE POLICY "Agents can insert properties" ON public.properties
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'agent')
    AND listed_by = auth.uid()
  );

CREATE POLICY "Agents can update own properties" ON public.properties
  FOR UPDATE USING (
    listed_by = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'agent')
  );
