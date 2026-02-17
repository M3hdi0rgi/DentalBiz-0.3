
-- NexusBiz: Dental Edition - SQLite Schema

CREATE TABLE patients (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    birth_date TEXT,
    gender TEXT,
    email TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE medical_alerts (
    id TEXT PRIMARY KEY,
    patient_id TEXT,
    alert_text TEXT NOT NULL,
    severity TEXT CHECK( severity IN ('low', 'medium', 'high', 'critical') ),
    FOREIGN KEY(patient_id) REFERENCES patients(id)
);

CREATE TABLE appointments (
    id TEXT PRIMARY KEY,
    patient_id TEXT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    type TEXT,
    status TEXT CHECK( status IN ('scheduled', 'confirmed', 'cancelled', 'completed') ),
    notes TEXT,
    google_event_id TEXT,
    last_sync_at DATETIME,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
);

CREATE TABLE odontogram_states (
    id TEXT PRIMARY KEY,
    patient_id TEXT,
    tooth_number INTEGER NOT NULL,
    surface_occlusal TEXT DEFAULT 'healthy',
    surface_buccal TEXT DEFAULT 'healthy',
    surface_lingual TEXT DEFAULT 'healthy',
    surface_mesial TEXT DEFAULT 'healthy',
    surface_distal TEXT DEFAULT 'healthy',
    overall_status TEXT DEFAULT 'healthy',
    notes TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
);

CREATE TABLE billing (
    id TEXT PRIMARY KEY,
    patient_id TEXT,
    appointment_id TEXT,
    amount DECIMAL(10, 2) NOT NULL,
    insurance_portion DECIMAL(10, 2),
    patient_portion DECIMAL(10, 2),
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(id),
    FOREIGN KEY(appointment_id) REFERENCES appointments(id)
);

CREATE TABLE google_sync_meta (
    id INTEGER PRIMARY KEY CHECK (id = 1), -- Single row for global settings
    is_sync_enabled BOOLEAN DEFAULT 0,
    last_global_sync DATETIME,
    google_calendar_id TEXT,
    access_token TEXT,
    refresh_token TEXT
);
