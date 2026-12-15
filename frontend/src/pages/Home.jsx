import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import ProfileForm from "../components/ProfileForm.jsx";

export default function Home() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState("");

  return (
    <main>
      <header className="hero">
        <h1>Quantum Card</h1>
        <p>Tap a card, share your profile. Create a digital profile, link it to an NFC card, and let people save your details with one tap.</p>
      </header>

      <section>
        <h2>Edit an existing profile</h2>
        <form className="inline" onSubmit={(e) => { e.preventDefault(); navigate(`/edit/${slug}`); }}>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="your-link-name" required />
          <button>Open</button>
        </form>
      </section>

      <section>
        <h2>Create a profile</h2>
        <ProfileForm
          submitLabel="Create profile"
          onSubmit={async (data) => {
            const created = await api.createProfile(data);
            navigate(`/edit/${created.slug}`);
          }}
        />
      </section>
    </main>
  );
}
