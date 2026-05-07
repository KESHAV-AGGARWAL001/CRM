-- Documents table for file attachments on leads and properties
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size BIGINT,
  category TEXT DEFAULT 'other' CHECK (category IN ('id_proof', 'address_proof', 'agreement', 'receipt', 'brochure', 'photo', 'floor_plan', 'legal', 'other')),
  uploaded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_documents_lead_id ON public.documents(lead_id);
CREATE INDEX idx_documents_property_id ON public.documents(property_id);
CREATE INDEX idx_documents_uploaded_by ON public.documents(uploaded_by);

CREATE TRIGGER set_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on documents" ON public.documents
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Agents can view documents for their leads" ON public.documents
  FOR SELECT USING (
    uploaded_by = auth.uid()
    OR lead_id IN (SELECT id FROM public.leads WHERE assigned_agent_id IN (
      SELECT id FROM public.agents WHERE profile_id = auth.uid()
    ))
  );

CREATE POLICY "Agents can upload documents" ON public.documents
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid()
  );

CREATE POLICY "Agents can delete own documents" ON public.documents
  FOR DELETE USING (
    uploaded_by = auth.uid()
  );

-- Create storage bucket for documents (run in Supabase Dashboard > Storage)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);
