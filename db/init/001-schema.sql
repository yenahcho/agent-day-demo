CREATE TABLE quality_batches (
  production_volume integer NOT NULL,
  production_cost numeric NOT NULL,
  supplier_quality numeric NOT NULL,
  delivery_delay integer NOT NULL,
  defect_rate numeric NOT NULL,
  quality_score numeric NOT NULL,
  maintenance_hours integer NOT NULL,
  downtime_percentage numeric NOT NULL,
  inventory_turnover numeric NOT NULL,
  stockout_rate numeric NOT NULL,
  worker_productivity numeric NOT NULL,
  safety_incidents integer NOT NULL,
  energy_consumption numeric NOT NULL,
  energy_efficiency numeric NOT NULL,
  additive_process_time numeric NOT NULL,
  additive_material_cost numeric NOT NULL,
  defect_status integer NOT NULL CHECK (defect_status IN (0, 1)),
  source_row integer GENERATED ALWAYS AS IDENTITY,
  batch_id text GENERATED ALWAYS AS ('BATCH-' || lpad(source_row::text, greatest(4, length(source_row::text)), '0')) STORED PRIMARY KEY
);

CREATE TABLE capa_records (
  batch_id text PRIMARY KEY REFERENCES quality_batches (batch_id),
  issue text NOT NULL CHECK (issue ~ '[^[:space:]]'),
  action text NOT NULL CHECK (action ~ '[^[:space:]]'),
  status text NOT NULL CHECK (status IN ('registered', 'in_progress', 'completed'))
);

GRANT SELECT ON quality_batches TO app_readonly;
