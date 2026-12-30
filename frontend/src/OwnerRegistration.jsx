import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const initialForm = {
  ownerName: "", email: "", phone: "", whatsapp: "",
  adminUsername: "", adminPassword: "",
  salonName: "", tagline: "",
  address: "", city: "", state: "", pincode: "",
  services: [], showStaffSelection: false, staffList: [],
  logoUrl: "", openingTime: "", closingTime: "",
  message: "", consent: false
};

function Field({ label, name, value, onChange, required, type = "text", placeholder, full = false, maxLength, minLength, min, step }) {
  return (
    <label className={full ? "field full" : "field"}>
      <span>{label}{required && <b> *</b>}</span>
      <input
        name={name}
        type={type}
        inputMode={type === "tel" ? "numeric" : undefined}
        pattern={type === "tel" ? "[0-9]*" : undefined}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder || ""}
        maxLength={maxLength}
        minLength={minLength}
        min={min}
        step={step}
      />
    </label>
  );
}

export default function OwnerRegistration() {
  const [form, setForm] = useState(initialForm);
  const [serviceDraft, setServiceDraft] = useState({ name: "", duration: "", category: "" });
  const [staffDraft, setStaffDraft] = useState({ name: "", role: "" });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState([]);

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    const phone = name === "phone" || name === "whatsapp";
    const nextValue = phone
      ? value.replace(/\D/g, "").slice(0, 10)
      : value;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : nextValue }));
  }

  function addService(event) {
    event.preventDefault();
    const service = {
      name: serviceDraft.name.trim(),
      duration: Number(serviceDraft.duration),
      category: serviceDraft.category.trim(),
    };
    setForm((current) => ({ ...current, services: [...current.services, service] }));
    setServiceDraft({ name: "", duration: "", category: "" });
  }

  function addStaffMember(event) {
    event.preventDefault();
    const staffMember = {
      name: staffDraft.name.trim(),
      role: staffDraft.role.trim(),
    };
    setForm((current) => ({ ...current, staffList: [...current.staffList, staffMember] }));
    setStaffDraft({ name: "", role: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError([]);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/owner-registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner_name: form.ownerName,
          email: form.email,
          adminUsername: form.adminUsername,
          adminPassword: form.adminPassword,
          phone_number: form.phone,
          whatsapp_number: form.whatsapp,
          salon_name: form.salonName,
          tagline: form.tagline,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          services: form.services,
          show_staff_selection: form.showStaffSelection,
          staffList: form.showStaffSelection ? form.staffList : [],
          logo_url: form.logoUrl,
          opening_time: form.openingTime,
          closing_time: form.closingTime,
          message: form.message,
          consent: form.consent
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          Array.isArray(data.messages)
            ? data.messages
            : [data.message || "Unable to submit your registration."],
        );
        return;
      }
      setResult(data);
      setForm(initialForm);
      setServiceDraft({ name: "", duration: "", category: "" });
      setStaffDraft({ name: "", role: "" });
    } catch (err) {
      setError([err.message || "Unable to connect to the server. Please try again."]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand-mark">S</div>
        <div><strong>CleverBees</strong><small>Salon business software</small></div>
      </header>

      <section className="hero">
        <span className="eyebrow">GROW YOUR SALON BUSINESS</span>
        <h1>Bring your salon online.</h1>
        <p>Tell us about your salon. Our team will contact you to discuss the right booking and management solution for your business.</p>
      </section>

      <form className="form-card" onSubmit={handleSubmit}>
        {result && (
          <div className="success" role="status">
            <strong>Registration submitted successfully!</strong>
            <span>{result.email_message || "Our team will contact you."}</span>
          </div>
        )}
        {error.length > 0 && (
          <div className="error" role="alert">
            {error.length === 1 ? error[0] : <ul>{error.map((message, index) => <li key={`${index}-${message}`}>{message}</li>)}</ul>}
          </div>
        )}

        <section className="form-section">
          <div className="section-heading"><span>01</span><div><h2>Owner information</h2><p>How can we contact you?</p></div></div>
          <div className="grid">
            <Field label="Owner full name" name="ownerName" value={form.ownerName} onChange={handleChange} required placeholder="Enter your full name" maxLength={100} />
            <Field label="Email address" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" maxLength={150} />
            <Field label="Mobile number" name="phone" type="tel" value={form.phone} onChange={handleChange} required placeholder="Enter mobile number" maxLength={10} />
            <Field label="WhatsApp number" name="whatsapp" type="tel" value={form.whatsapp} onChange={handleChange} required placeholder="Enter whatsapp number" maxLength={10} />
          </div>
        </section>

        <section className="form-section">
          <div className="section-heading"><span>02</span><div><h2>Salon Information</h2><p>Tell us about your business.</p></div></div>
          <div className="grid">
            <Field label="Salon / business name" name="salonName" value={form.salonName} onChange={handleChange} required placeholder="Enter salon name" maxLength={150} />
            <label className="field full">
              <span>About your salon</span>
              <textarea name="tagline" value={form.tagline} onChange={handleChange} rows="3" maxLength="150" placeholder="Briefly describe your salon" />
            </label>
          </div>
        </section>

        <section className="form-section">
          <div className="section-heading"><span>03</span><div><h2>Admin account</h2><p>Choose the credentials for your salon dashboard.</p></div></div>
          <div className="grid">
            <Field label="Admin username" name="adminUsername" value={form.adminUsername} onChange={handleChange} required placeholder="Choose a username" maxLength={64} />
            <Field label="Admin password" name="adminPassword" type="password" value={form.adminPassword} onChange={handleChange} required  minLength={5} maxLength={150} />
          </div>
        </section>

        <section className="form-section">
          <div className="section-heading"><span>04</span><div><h2>Salon location</h2><p>Where is your business located?</p></div></div>
          <div className="grid">
            <Field label="Full address" name="address" value={form.address} onChange={handleChange} required placeholder="Street, area, landmark" full maxLength={300} />
            <Field label="City" name="city" value={form.city} onChange={handleChange} required placeholder="City" maxLength={100} />
            <Field label="State" name="state" value={form.state} onChange={handleChange} required placeholder="State" maxLength={100} />
            <Field label="PIN code" name="pincode" value={form.pincode} onChange={handleChange} required placeholder="PIN code" maxLength={12} />
          </div>
        </section>

        <section className="form-section">
          <div className="section-heading"><span>05</span><div><h2>Business requirements</h2><p>Help us understand the size of your salon.</p></div></div>
          <div className="grid">
            <div className="field full">
              <label className="consent">
                <input type="checkbox" name="showStaffSelection" checked={form.showStaffSelection} onChange={handleChange} />
                <span>Show staff selection to customers</span>
              </label>
            </div>
            {form.showStaffSelection && (
              <div className="field full staff-editor">
                <span>Staff members customers can choose</span>
                <div className="grid">
                  <Field label="Name" name="staffName" value={staffDraft.name} onChange={(event) => setStaffDraft((current) => ({ ...current, name: event.target.value }))} maxLength={100} />
                  <Field label="Role" name="staffRole" value={staffDraft.role} onChange={(event) => setStaffDraft((current) => ({ ...current, role: event.target.value }))} maxLength={100} />
                </div>
                <button className="submit secondary" type="button" disabled={!staffDraft.name.trim() || !staffDraft.role.trim()} onClick={addStaffMember}>Add staff member</button>
                {form.staffList.map((staffMember, index) => (
                  <div className="list-item" key={index}>
                    <span>{staffMember.name} — {staffMember.role}</span>
                    <button className="remove-button" type="button" onClick={() => setForm((current) => ({ ...current, staffList: current.staffList.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button>
                  </div>
                ))}
              </div>
            )}
            <div className="field full">
              <span className="services-title">Services offered</span>
              <div className="grid">
                <Field label="Service name" name="serviceName" value={serviceDraft.name} onChange={(event) => setServiceDraft((current) => ({ ...current, name: event.target.value }))} maxLength={150} />
                <Field label="Duration (minutes)" name="serviceDuration" type="number" value={serviceDraft.duration} onChange={(event) => setServiceDraft((current) => ({ ...current, duration: event.target.value }))} min={1} step={1} />
                <Field label="Category" name="serviceCategory" value={serviceDraft.category} onChange={(event) => setServiceDraft((current) => ({ ...current, category: event.target.value }))} maxLength={100} />
              </div>
              <button className="submit" type="button" disabled={!serviceDraft.name.trim() || !Number.isInteger(Number(serviceDraft.duration)) || Number(serviceDraft.duration) < 1 || !serviceDraft.category.trim()} onClick={addService}>Add service</button>
              {form.services.map((service, index) => (
                <div className="field" key={index}>
                  <span>{service.name} · {service.duration} min · {service.category}</span>
                  <button className="submit" type="button" onClick={() => setForm((current) => ({ ...current, services: current.services.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="form-section">
          <div className="section-heading"><span>06</span><div><h2>Salon brand & opening hours</h2><p>Optional details to help us prepare.</p></div></div>
          <div className="grid">
            <Field label="Salon logo URL" name="logoUrl" type="url" value={form.logoUrl} onChange={handleChange} placeholder="https://example.com/logo.png" maxLength={500} />
            <Field label="Opening time" name="openingTime" type="time" value={form.openingTime} onChange={handleChange} />
            <Field label="Closing time" name="closingTime" type="time" value={form.closingTime} onChange={handleChange} />
            <label className="field full">
              <span>Questions or requirements</span>
              <textarea name="message" value={form.message} onChange={handleChange} rows="3" maxLength="1500" placeholder="Tell us what you need from the software" />
            </label>
          </div>
        </section>

        <label className="consent">
          <input type="checkbox" name="consent" checked={form.consent} onChange={handleChange} required />
          <span>I agree that your team may contact me about the salon software and this registration.</span>
        </label>
        <button className="submit" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit salon registration"}
          <span>→</span>
        </button>
        <p className="privacy-note">Your information will be used to respond to your software enquiry.</p>
      </form>
      <footer>© {new Date().getFullYear()} CleaverBees · Salon registration</footer>
    </main>
  );
}
