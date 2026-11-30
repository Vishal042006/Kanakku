export type LanguageCode = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml';

export interface Message {
  id: string;
  conversation_id: string;
  sender: 'user' | 'assistant';
  content: string;
  audio_url?: string;
  extracted_data?: Record<string, any>;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  language: LanguageCode;
  city?: string;
  created_at: string;
  updated_at: string;
  messages: Message[];
}

export interface ServiceAnalysis {
  id: string;
  conversation_id?: string;
  category: string;
  repair_type: string;
  problem_description: string;
  technician_recommendation: string;
  quoted_amount: number;
  labour_charges?: number;
  material_charges?: number;
  indicative_low: number;
  indicative_typical: number;
  indicative_high: number;
  parts_cost_min: number;
  parts_cost_max: number;
  labour_cost_min: number;
  labour_cost_max: number;
  price_classification: 'within_range' | 'above_range' | 'below_range' | 'insufficient_data';
  price_difference: number;
  explanation: string;
  necessity_assessment: string;
  questions_to_ask: string[];
  alternatives: string[];
  source_name: string;
  source_type: string;
  confidence: string;
  created_at: string;
}

export interface PriceBenchmark {
  id: string;
  category: string;
  subcategory?: string;
  repair_type: string;
  name: string;
  description?: string;
  parts_cost_min: number;
  parts_cost_max: number;
  labour_min: number;
  labour_max: number;
  typical_range_min: number;
  typical_range_max: number;
  confidence: string;
  source_name: string;
  source_type: string;
  city_tier: string;
  notes?: string;
  last_updated: string;
}

export interface ServiceAgreement {
  id: string;
  provider_name: string;
  provider_phone?: string;
  category: string;
  repair_summary: string;
  agreed_amount: number;
  labour_included: boolean;
  materials_included: boolean;
  materials_cost?: number;
  labour_cost?: number;
  date: string;
  warranty_period?: string;
  status: 'agreed' | 'in_progress' | 'completed' | 'disputed';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BillComparison {
  id: string;
  agreement_id: string;
  final_amount: number;
  agreed_amount: number;
  difference: number;
  verdict: 'matches_agreement' | 'minor_variance' | 'significant_discrepancy' | 'below_agreed_amount';
  discrepancies: string[];
  line_items: Array<{ name: string; cost: number }>;
  notes?: string;
  created_at: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  name_local: Record<string, string>;
  icon: string;
  repairs: Array<{ id: string; name: string }>;
}
