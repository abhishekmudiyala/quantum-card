import { useState } from "react";

const EMPTY = { slug: "", name: "", title: "", company: "", bio: "", email: "", phone: "", links: [] };

export default function ProfileForm({ initial = EMPTY, submitLabel, onSubmit }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial, email: initial.email || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setLink = (i, key) => (e) => {
    const links = form.links.map((l, j) => (j === i ? { ...l, [key]: e.target.value } : l));
    setForm({ ...form, links });
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const links = form.links.filter((l) => l.label && l.url);
      await onSubmit({ ...form, email: form.email || null, links });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <label>Link name<input value={form.slug} onChange={set("slug")} placeholder="jane-doe" required pattern="[a-z0-9-]{3,40}" title="3–40 lowercase letters, numbers or dashes" /></label>
      <label>Full name<input value={form.name} onChange={set("name")} required /></label>
      <label>Job title<input value={form.title} onChange={set("title")} /></label>
      <label>Company<input value={form.company} onChange={set("company")} /></label>
      <label>Email<input type="email" value={form.email} onChange={set("email")} /></label>
      <label>Phone<input value={form.phone} onChange={set("phone")} /></label>
      <label className="wide">Bio<textarea value={form.bio} onChange={set("bio")} maxLength={500} rows={3} /></label>

      <fieldset className="wide">
        <legend>Links</legend>
        {form.links.map((link, i) => (
          <div className="link-row" key={i}>
            <input placeholder="Label" value={link.label} onChange={setLink(i, "label")} />
            <input placeholder="https://…" type="url" value={link.url} onChange={setLink(i, "url")} />
            <button type="button" className="ghost" onClick={() => setForm({ ...form, links: form.links.filter((_, j) => j !== i) })}>✕</button>
          </div>
        ))}
        <button type="button" className="ghost" onClick={() => setForm({ ...form, links: [...form.links, { label: "", url: "" }] })}>+ Add link</button>
      </fieldset>

      {error && <p className="error wide">{error}</p>}
      <button className="wide" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}
