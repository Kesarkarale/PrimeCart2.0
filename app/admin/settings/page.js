
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_SETTINGS = {
  store_name: "PrimeCart",
  store_email: "",
  store_phone: "",
  store_address: "",
  currency: "INR",
  shipping_charge: 79,
  free_shipping_limit: 999,
  support_email: "",
};

const TABS = [
  { id: "general", label: "General", icon: "🏪" },
  { id: "contact", label: "Contact", icon: "✉️" },
  { id: "shipping", label: "Shipping", icon: "🚚" },
];

export default function AdminSettingsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [savedSettings, setSavedSettings] = useState(DEFAULT_SETTINGS);
  const [recordId, setRecordId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  const hasChanges = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSettings),
    [settings, savedSettings]
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setUnauthorized(true);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (profile?.role !== "admin") {
        setUnauthorized(true);
        return;
      }

      setIsAdmin(true);

      const { data, error: settingsError } = await supabase
        .from("store_settings")
        .select(
          "id, store_name, store_email, store_phone, store_address, currency, shipping_charge, free_shipping_limit, support_email"
        )
        .order("id", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (settingsError) throw settingsError;

      if (data) {
        const loaded = {
          store_name: data.store_name ?? DEFAULT_SETTINGS.store_name,
          store_email: data.store_email ?? "",
          store_phone: data.store_phone ?? "",
          store_address: data.store_address ?? "",
          currency: data.currency ?? "INR",
          shipping_charge: Number(data.shipping_charge ?? 79),
          free_shipping_limit: Number(data.free_shipping_limit ?? 999),
          support_email: data.support_email ?? "",
        };

        setRecordId(data.id);
        setSettings(loaded);
        setSavedSettings(loaded);
      } else {
        setRecordId(null);
        setSettings(DEFAULT_SETTINGS);
        setSavedSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      setError(err.message || "Unable to load settings.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function updateField(name, value) {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
    setSuccess("");
    setError("");
  }

  function validateSettings() {
    if (!settings.store_name.trim()) {
      return "Store name is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (settings.store_email && !emailPattern.test(settings.store_email)) {
      return "Please enter a valid store email.";
    }

    if (settings.support_email && !emailPattern.test(settings.support_email)) {
      return "Please enter a valid support email.";
    }

    if (
      settings.store_phone &&
      !/^[0-9+\-\s()]{7,20}$/.test(settings.store_phone)
    ) {
      return "Please enter a valid phone number.";
    }

    if (
      settings.shipping_charge === "" ||
      Number(settings.shipping_charge) < 0 ||
      !Number.isFinite(Number(settings.shipping_charge))
    ) {
      return "Shipping charge must be zero or greater.";
    }

    if (
      settings.free_shipping_limit === "" ||
      Number(settings.free_shipping_limit) < 0 ||
      !Number.isFinite(Number(settings.free_shipping_limit))
    ) {
      return "Free shipping limit must be zero or greater.";
    }

    return "";
  }

  async function handleSave(event) {
    event.preventDefault();

    const validationError = validateSettings();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    if (!hasChanges) {
      setSuccess("Your settings are already up to date.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // Verify the current user again before saving.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (profile?.role !== "admin") {
        throw new Error("Only administrators can update store settings.");
      }

      const payload = {
        store_name: settings.store_name.trim(),
        store_email: settings.store_email.trim(),
        store_phone: settings.store_phone.trim(),
        store_address: settings.store_address.trim(),
        currency: settings.currency,
        shipping_charge: Number(settings.shipping_charge),
        free_shipping_limit: Number(settings.free_shipping_limit),
        support_email: settings.support_email.trim(),
        updated_at: new Date().toISOString(),
      };

      let result;

      if (recordId !== null) {
        result = await supabase
          .from("store_settings")
          .update(payload)
          .eq("id", recordId)
          .select("id")
          .single();
      } else {
        result = await supabase
          .from("store_settings")
          .insert(payload)
          .select("id")
          .single();
      }

      if (result.error) throw result.error;

      setRecordId(result.data.id);
      setSavedSettings({ ...settings });
      setSuccess("Store settings saved successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    if (!hasChanges) return;

    const confirmed = window.confirm(
      "Discard all unsaved changes and restore the last saved settings?"
    );

    if (!confirmed) return;

    setSettings({ ...savedSettings });
    setError("");
    setSuccess("Unsaved changes have been discarded.");
  }

  function currencySymbol() {
    const symbols = {
      INR: "₹",
      USD: "$",
      EUR: "€",
      GBP: "£",
    };

    return symbols[settings.currency] || settings.currency;
  }

  if (loading) {
    return (
      <main className="settings-page">
        <div className="loading-card">
          <div className="loader" />
          <h3>Loading store settings</h3>
          <p>Please wait while we connect to your store.</p>
        </div>

        <style jsx>{styles}</style>
      </main>
    );
  }

  if (unauthorized || !isAdmin) {
    return (
      <main className="settings-page">
        <div className="access-card">
          <div className="access-icon">🔒</div>
          <h2>Admin access required</h2>
          <p>You need administrator permission to access store settings.</p>
          <button
            className="primary-btn"
            onClick={() => (window.location.href = "/dashboard")}
          >
            Go to Dashboard
          </button>
        </div>

        <style jsx>{styles}</style>
      </main>
    );
  }

  return (
    <main className="settings-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">STORE MANAGEMENT</div>
          <h1>Store Settings</h1>
          <p>Manage your store information and checkout preferences.</p>
        </div>

        <div className="heading-actions">
          <span className={`save-state ${hasChanges ? "unsaved" : "saved"}`}>
            <span className="state-dot" />
            {hasChanges ? "Unsaved changes" : "All changes saved"}
          </span>

          <button className="refresh-btn" onClick={loadSettings} disabled={saving}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert error-alert">
          <span>⚠️</span>
          <p>{error}</p>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="alert success-alert">
          <span>✓</span>
          <p>{success}</p>
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="sidebar-title">SETTINGS MENU</div>

          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span>{tab.label}</span>
              <span className="tab-arrow">›</span>
            </button>
          ))}

          <div className="sidebar-help">
            <div className="help-icon">💡</div>
            <strong>Need help?</strong>
            <p>Update your store details carefully. Changes are saved to your database.</p>
          </div>
        </aside>

        <section className="settings-content">
          <form onSubmit={handleSave}>
            {activeTab === "general" && (
              <div className="settings-card">
                <div className="section-heading">
                  <div>
                    <h2>General Information</h2>
                    <p>Basic identity and details of your online store.</p>
                  </div>
                  <span className="section-icon">🏪</span>
                </div>

                <div className="form-grid">
                  <div className="field full">
                    <label>Store Name <span>*</span></label>
                    <input
                      type="text"
                      value={settings.store_name}
                      onChange={(e) => updateField("store_name", e.target.value)}
                      placeholder="Enter your store name"
                      maxLength={100}
                    />
                    <small>This name represents your online store.</small>
                  </div>

                  <div className="field">
                    <label>Store Email</label>
                    <input
                      type="email"
                      value={settings.store_email}
                      onChange={(e) => updateField("store_email", e.target.value)}
                      placeholder="hello@example.com"
                    />
                  </div>

                  <div className="field">
                    <label>Currency</label>
                    <select
                      value={settings.currency}
                      onChange={(e) => updateField("currency", e.target.value)}
                    >
                      <option value="INR">INR - Indian Rupee (₹)</option>
                      <option value="USD">USD - US Dollar ($)</option>
                      <option value="EUR">EUR - Euro (€)</option>
                      <option value="GBP">GBP - British Pound (£)</option>
                    </select>
                    <small>Changing this does not convert existing product prices.</small>
                  </div>

                  <div className="field full">
                    <label>Store Address</label>
                    <textarea
                      rows={4}
                      value={settings.store_address}
                      onChange={(e) => updateField("store_address", e.target.value)}
                      placeholder="Enter your complete business address"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "contact" && (
              <div className="settings-card">
                <div className="section-heading">
                  <div>
                    <h2>Contact Information</h2>
                    <p>How customers can contact your business.</p>
                  </div>
                  <span className="section-icon">✉️</span>
                </div>

                <div className="form-grid">
                  <div className="field full">
                    <label>Business Phone Number</label>
                    <input
                      type="tel"
                      value={settings.store_phone}
                      onChange={(e) => updateField("store_phone", e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                    <small>Include your country code if required.</small>
                  </div>

                  <div className="field full">
                    <label>Support Email</label>
                    <input
                      type="email"
                      value={settings.support_email}
                      onChange={(e) => updateField("support_email", e.target.value)}
                      placeholder="support@example.com"
                    />
                    <small>Customer support email address.</small>
                  </div>

                  <div className="info-note full">
                    <span>ⓘ</span>
                    <p>
                      These details are stored in your settings table. Your
                      storefront and email templates will use them only after
                      those features are connected to these settings.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="settings-card">
                <div className="section-heading">
                  <div>
                    <h2>Shipping Configuration</h2>
                    <p>Set the delivery charges and free shipping threshold.</p>
                  </div>
                  <span className="section-icon">🚚</span>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label>Standard Shipping Charge</label>
                    <div className="input-with-symbol">
                      <span>{currencySymbol()}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={settings.shipping_charge}
                        onChange={(e) => updateField("shipping_charge", e.target.value)}
                        placeholder="79"
                      />
                    </div>
                    <small>Delivery fee charged below the free shipping limit.</small>
                  </div>

                  <div className="field">
                    <label>Free Shipping Minimum Order</label>
                    <div className="input-with-symbol">
                      <span>{currencySymbol()}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={settings.free_shipping_limit}
                        onChange={(e) =>
                          updateField("free_shipping_limit", e.target.value)
                        }
                        placeholder="999"
                      />
                    </div>
                    <small>Orders at or above this amount qualify for free shipping.</small>
                  </div>

                  <div className="shipping-preview full">
                    <div>
                      <span className="preview-label">CHECKOUT PREVIEW</span>
                      <h3>Shipping example</h3>
                      <p>Illustrative order value: {currencySymbol()}500</p>
                    </div>
                    <div className="preview-price">
                      {Number(settings.free_shipping_limit) <= 500
                        ? "FREE"
                        : `${currencySymbol()}${Number(settings.shipping_charge || 0).toFixed(2)}`}
                    </div>
                  </div>

                  <div className="info-note full">
                    <span>ⓘ</span>
                    <p>
                      Saving these values updates the settings record. Your
                      checkout calculation must read this record for the new
                      shipping rules to take effect at checkout.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="form-footer">
              <div className="footer-note">
                <span className="secure-icon">🔐</span>
                <span>Your changes are stored securely in Supabase.</span>
              </div>

              <div className="footer-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleReset}
                  disabled={!hasChanges || saving}
                >
                  Discard Changes
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving || !hasChanges}
                >
                  {saving ? (
                    <>
                      <span className="button-loader" />
                      Saving...
                    </>
                  ) : (
                    <>✓ Save Changes</>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>

        <aside className="preview-column">
          <div className="preview-card">
            <div className="preview-top">
              <span>STORE PREVIEW</span>
              <span className="live-indicator">● LIVE</span>
            </div>

            <div className="store-logo">P<span> C</span></div>
            <h2>{settings.store_name || "Your Store Name"}</h2>
            <p className="preview-address">
              {settings.store_address || "Your store address will appear here."}
            </p>

            <div className="preview-divider" />

            <div className="preview-detail">
              <span>Store email</span>
              <strong>{settings.store_email || "Not added"}</strong>
            </div>
            <div className="preview-detail">
              <span>Phone</span>
              <strong>{settings.store_phone || "Not added"}</strong>
            </div>
            <div className="preview-detail">
              <span>Support</span>
              <strong>{settings.support_email || "Not added"}</strong>
            </div>

            <div className="preview-divider" />

            <div className="preview-detail">
              <span>Shipping charge</span>
              <strong>
                {currencySymbol()}{Number(settings.shipping_charge || 0).toFixed(2)}
              </strong>
            </div>
            <div className="preview-detail">
              <span>Free shipping above</span>
              <strong>
                {currencySymbol()}{Number(settings.free_shipping_limit || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="tip-card">
            <span>✨</span>
            <div>
              <strong>Quick tip</strong>
              <p>Keep your contact information updated so customers can reach you easily.</p>
            </div>
          </div>
        </aside>
      </div>

      <style jsx>{styles}</style>
    </main>
  );
}

const styles = `
  .settings-page {
    min-height: 100vh;
    padding: 32px;
    background: #faf8f3;
    color: #292722;
    font-family: Inter, Arial, sans-serif;
  }

  .page-heading {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    margin-bottom: 28px;
  }

  .eyebrow {
    color: #b8872d;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.8px;
    margin-bottom: 9px;
  }

  .page-heading h1 {
    font-size: 30px;
    letter-spacing: -1px;
    margin: 0;
    font-weight: 800;
  }

  .page-heading p {
    color: #858078;
    font-size: 13px;
    margin: 8px 0 0;
  }

  .heading-actions, .footer-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .save-state {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 11px;
    font-weight: 700;
    padding: 9px 12px;
    border-radius: 30px;
  }

  .save-state.saved {
    color: #28764c;
    background: #eaf5ed;
  }

  .save-state.unsaved {
    color: #9a681b;
    background: #fff3dc;
  }

  .state-dot {
    height: 7px;
    width: 7px;
    border-radius: 50%;
    background: currentColor;
  }

  .refresh-btn, .secondary-btn {
    border: 1px solid #e9e3d8;
    background: white;
    color: #514b40;
    padding: 11px 15px;
    border-radius: 9px;
    font-weight: 700;
    font-size: 12px;
    cursor: pointer;
  }

  button:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  .settings-layout {
    display: grid;
    grid-template-columns: 205px minmax(0, 1fr) 270px;
    gap: 20px;
    align-items: start;
  }

  .settings-sidebar, .settings-card, .preview-card, .tip-card {
    background: #fff;
    border: 1px solid #eee9df;
    border-radius: 15px;
    box-shadow: 0 4px 18px rgba(48, 39, 20, .035);
  }

  .settings-sidebar {
    padding: 17px 12px;
  }

  .sidebar-title {
    color: #a69c8b;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.2px;
    padding: 5px 10px 15px;
  }

  .tab-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    border: 0;
    background: transparent;
    padding: 13px 10px;
    border-radius: 9px;
    color: #6f6a61;
    font-size: 12px;
    font-weight: 700;
    text-align: left;
    cursor: pointer;
    margin-bottom: 5px;
    transition: .2s;
  }

  .tab-btn:hover {
    background: #faf7f0;
    color: #9b6d21;
  }

  .tab-btn.active {
    color: #986b20;
    background: #fbf4e6;
  }

  .tab-icon {
    font-size: 16px;
  }

  .tab-arrow {
    margin-left: auto;
    font-size: 20px;
  }

  .sidebar-help {
    border-top: 1px solid #f0ece4;
    margin-top: 22px;
    padding: 19px 9px 5px;
  }

  .help-icon {
    font-size: 22px;
    margin-bottom: 10px;
  }

  .sidebar-help strong {
    display: block;
    font-size: 12px;
  }

  .sidebar-help p {
    color: #898379;
    font-size: 11px;
    line-height: 1.7;
    margin: 7px 0 0;
  }

  .settings-card {
    padding: 25px;
  }

  .section-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0ece5;
    padding-bottom: 20px;
    margin-bottom: 24px;
  }

  .section-heading h2 {
    font-size: 17px;
    margin: 0;
    font-weight: 800;
  }

  .section-heading p {
    color: #918b81;
    font-size: 12px;
    margin: 7px 0 0;
  }

  .section-icon {
    height: 42px;
    width: 42px;
    display: grid;
    place-items: center;
    background: #fbf4e6;
    border-radius: 12px;
    font-size: 19px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 21px 17px;
  }

  .field {
    min-width: 0;
  }

  .field.full, .info-note.full, .shipping-preview.full {
    grid-column: 1 / -1;
  }

  .field label {
    display: block;
    color: #49443b;
    font-size: 12px;
    font-weight: 750;
    margin-bottom: 9px;
  }

  .field label span {
    color: #c15d45;
  }

  .field input, .field select, .field textarea {
    width: 100%;
    border: 1px solid #e8e2d8;
    background: #fff;
    border-radius: 9px;
    padding: 12px 13px;
    color: #38342d;
    font-family: inherit;
    font-size: 12px;
    outline: none;
    transition: .2s;
  }

  .field input:focus, .field select:focus, .field textarea:focus {
    border-color: #c79a3b;
    box-shadow: 0 0 0 3px rgba(199, 154, 59, .12);
  }

  .field textarea {
    resize: vertical;
    min-height: 95px;
  }

  .field small {
    display: block;
    color: #9a9489;
    font-size: 10px;
    margin-top: 7px;
    line-height: 1.5;
  }

  .input-with-symbol {
    display: flex;
    align-items: center;
    border: 1px solid #e8e2d8;
    border-radius: 9px;
    overflow: hidden;
  }

  .input-with-symbol:focus-within {
    border-color: #c79a3b;
    box-shadow: 0 0 0 3px rgba(199, 154, 59, .12);
  }

  .input-with-symbol span {
    padding: 0 12px;
    color: #9b722b;
    font-weight: 800;
    font-size: 14px;
  }

  .input-with-symbol input {
    border: 0;
    border-radius: 0;
    box-shadow: none !important;
  }

  .info-note {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 13px;
    background: #faf7f0;
    border: 1px solid #f0e7d5;
    border-radius: 9px;
  }

  .info-note span {
    color: #ad7d2c;
    font-weight: 900;
  }

  .info-note p {
    color: #777064;
    font-size: 11px;
    line-height: 1.6;
    margin: 0;
  }

  .shipping-preview {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    background: #fbf7ee;
    border: 1px solid #efe4cf;
    border-radius: 11px;
    padding: 17px;
  }

  .preview-label {
    color: #a47a34;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .shipping-preview h3 {
    font-size: 13px;
    margin: 7px 0 4px;
  }

  .shipping-preview p {
    color: #8e877b;
    font-size: 11px;
    margin: 0;
  }

  .preview-price {
    color: #a4772b;
    font-size: 19px;
    font-weight: 850;
  }

  .form-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding-top: 20px;
  }

  .footer-note {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #928b80;
    font-size: 10px;
  }

  .primary-btn {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 9px;
    border: 0;
    border-radius: 9px;
    padding: 12px 18px;
    background: linear-gradient(135deg, #cda34f, #ad7b25);
    color: white;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 4px 10px rgba(173, 123, 37, .16);
    transition: .2s;
  }

  .primary-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 15px rgba(173, 123, 37, .22);
  }

  .preview-card {
    padding: 20px 17px;
  }

  .preview-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #a39b8d;
    font-size: 9px;
    font-weight: 850;
    letter-spacing: 1px;
  }

  .live-indicator {
    color: #31875a;
    font-size: 9px;
  }

  .store-logo {
    display: grid;
    place-items: center;
    height: 48px;
    width: 48px;
    margin: 23px 0 13px;
    background: #fbf4e6;
    color: #292722;
    border-radius: 13px;
    font-size: 17px;
    font-weight: 900;
  }

  .store-logo span {
    color: #bd8d36;
  }

  .preview-card h2 {
    font-size: 18px;
    margin: 0;
    overflow-wrap: anywhere;
  }

  .preview-address {
    color: #8e877d;
    font-size: 11px;
    line-height: 1.6;
    margin: 8px 0 0;
    overflow-wrap: anywhere;
  }

  .preview-divider {
    height: 1px;
    background: #f0ece5;
    margin: 18px 0;
  }

  .preview-detail {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 14px;
  }

  .preview-detail:last-child {
    margin-bottom: 0;
  }

  .preview-detail span {
    color: #9a9388;
    font-size: 10px;
  }

  .preview-detail strong {
    color: #4c473e;
    font-size: 11px;
    overflow-wrap: anywhere;
  }

  .tip-card {
    display: flex;
    gap: 11px;
    padding: 15px;
    margin-top: 14px;
    background: #fffcf5;
  }

  .tip-card > span {
    font-size: 19px;
  }

  .tip-card strong {
    font-size: 11px;
  }

  .tip-card p {
    color: #898174;
    font-size: 10px;
    line-height: 1.6;
    margin: 5px 0 0;
  }

  .alert {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 15px;
    margin-bottom: 17px;
    border-radius: 9px;
    font-size: 12px;
  }

  .alert p {
    margin: 0;
    flex: 1;
  }

  .alert button {
    border: 0;
    background: transparent;
    font-size: 18px;
    cursor: pointer;
  }

  .error-alert {
    color: #a13e35;
    background: #fff0ee;
    border: 1px solid #f4d4d0;
  }

  .success-alert {
    color: #28764c;
    background: #edf8f0;
    border: 1px solid #d5eadb;
  }

  .loading-card, .access-card {
    max-width: 430px;
    margin: 100px auto;
    padding: 40px 25px;
    text-align: center;
    background: white;
    border: 1px solid #eee9df;
    border-radius: 16px;
  }

  .loading-card h3, .access-card h2 {
    font-size: 18px;
    margin: 15px 0 7px;
  }

  .loading-card p, .access-card p {
    color: #898379;
    font-size: 12px;
    line-height: 1.6;
  }

  .loader, .button-loader {
    border: 3px solid #f0e7d5;
    border-top-color: #b8872d;
    border-radius: 50%;
    animation: spin .8s linear infinite;
  }

  .loader {
    height: 34px;
    width: 34px;
    margin: 0 auto;
  }

  .button-loader {
    height: 13px;
    width: 13px;
    border-width: 2px;
    border-color: rgba(255,255,255,.4);
    border-top-color: white;
  }

  .access-icon {
    font-size: 35px;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1150px) {
    .settings-layout {
      grid-template-columns: 190px minmax(0, 1fr);
    }

    .preview-column {
      grid-column: 2;
    }

    .preview-card {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 18px;
    }

    .preview-top, .preview-divider, .store-logo,
    .preview-card h2, .preview-address {
      grid-column: 1 / -1;
    }

    .preview-detail {
      margin: 0;
    }
  }

  @media (max-width: 750px) {
    .settings-page {
      padding: 18px 13px;
    }

    .page-heading {
      align-items: flex-start;
      flex-direction: column;
    }

    .page-heading h1 {
      font-size: 25px;
    }

    .settings-layout {
      grid-template-columns: 1fr;
    }

    .settings-sidebar {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .sidebar-title, .sidebar-help {
      display: none;
    }

    .tab-btn {
      width: auto;
      flex: 1;
      justify-content: center;
      padding: 12px 8px;
      margin: 0;
    }

    .tab-arrow {
      display: none;
    }

    .settings-card {
      padding: 19px 15px;
    }

    .form-grid {
      grid-template-columns: 1fr;
    }

    .field.full, .info-note.full, .shipping-preview.full {
      grid-column: auto;
    }

    .form-footer {
      align-items: stretch;
      flex-direction: column;
    }

    .footer-actions {
      justify-content: flex-end;
    }

    .preview-column {
      grid-column: auto;
    }

    .preview-card {
      display: block;
    }

    .preview-detail {
      margin-bottom: 14px;
    }
  }

  @media (max-width: 420px) {
    .heading-actions {
      width: 100%;
      justify-content: space-between;
    }

    .tab-btn {
      font-size: 10px;
      gap: 5px;
    }

    .footer-actions {
      flex-direction: column-reverse;
    }

    .footer-actions button {
      width: 100%;
    }
  }
`;
