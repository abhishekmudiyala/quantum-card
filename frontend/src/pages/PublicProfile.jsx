import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";

const initials = (name) => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export default function PublicProfile() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getProfile(slug).then(setProfile).catch((err) => setError(err.message));
  }, [slug]);

  if (error) return <main className="public"><p className="error">{error}</p></main>;
  if (!profile) return <main className="public"><p>Loading…</p></main>;

  return (
    <main className="public">
      <article className="card profile">
        <div className="avatar">{initials(profile.name)}</div>
        <h1>{profile.name}</h1>
        {(profile.title || profile.company) && (
          <p className="muted">{[profile.title, profile.company].filter(Boolean).join(" · ")}</p>
        )}
        {profile.bio && <p>{profile.bio}</p>}

        <a className="button" href={api.vcardUrl(profile.slug)}>Save contact</a>
        <div className="contact">
          {profile.email && <a href={`mailto:${profile.email}`}>✉ {profile.email}</a>}
          {profile.phone && <a href={`tel:${profile.phone}`}>☎ {profile.phone}</a>}
          {profile.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">↗ {l.label}</a>
          ))}
        </div>
      </article>
    </main>
  );
}
