export interface Document {
  id: string;
  lead_id: string | null;
  property_id: string | null;
  name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  category: "id_proof" | "address_proof" | "agreement" | "receipt" | "brochure" | "photo" | "floor_plan" | "legal" | "other";
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentWithUploader extends Document {
  profiles: {
    full_name: string;
    email: string;
  } | null;
}
