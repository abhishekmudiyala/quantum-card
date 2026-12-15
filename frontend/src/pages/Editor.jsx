import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { nfcSupported, writeUrlToTag } from "../nfc.js";
import ProfileForm from "../components/ProfileForm.jsx";

export default function Editor() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [cards, setCards] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getProfile(slug), api.listCards(slug)])
      .then(([p, c]) => { setProfile(p); setCards(c); })
      .catch((err) => setError(err.message));
  }, [slug]);

  async function addCard() {
    const card = await api.createCard(slug, `Card ${cards.length + 1}`);
    setCards([...cards, card]);
  }

  async function writeCard(card) {
    setStatus("Hold the NFC card against the back of your phone…");
    try {
      await writeUrlToTag(card.tap_url);
      setStatus(`Written! Tapping "${card.label}" now opens your profile.`);
    } catch (err) {
      setStatus(err.message);
    }
  }

  async function removeCard(code) {
    await api.deleteCard(code);
    setCards(cards.filter((c) => c.code !== code));
  }

  if (error) return <main><p className="error">{error}</p><Link to="/">Back</Link></main>;
  if (!profile) return <main><p>Loading…</p></main>;

  return (
    <main>
      <p><Link to="/">← Home</Link> · <Link to={`/p/${profile.slug}`}>View public profile</Link></p>
      <h1>Edit {profile.name}</h1>

      <ProfileForm
        key={profile.slug}
        initial={profile}
        submitLabel="Save changes"
        onSubmit={async (data) => {
          const updated = await api.updateProfile(slug, data);
          setProfile(updated);
          setStatus("Saved.");
          if (updated.slug !== slug) navigate(`/edit/${updated.slug}`);
        }}
      />

      <section>
        <h2>NFC cards</h2>
        {!nfcSupported() && (
          <p className="muted">Writing cards needs Chrome on Android. On other devices, copy the tap URL into an NFC writer app.</p>
        )}
        <ul className="cards">
          {cards.map((card) => (
            <li key={card.code} className="card">
              <strong>{card.label}</strong>
              <code>{card.tap_url}</code>
              <span className="muted">{card.tap_count} taps</span>
              <div className="actions">
                <button onClick={() => writeCard(card)} disabled={!nfcSupported()}>Write to card</button>
                <button className="ghost" onClick={() => navigator.clipboard.writeText(card.tap_url)}>Copy URL</button>
                <button className="ghost" onClick={() => removeCard(card.code)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
        <button onClick={addCard}>+ Register a new card</button>
        {status && <p className="status">{status}</p>}
      </section>
    </main>
  );
}
