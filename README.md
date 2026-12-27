# Quantum Card

An NFC-based digital profile platform: **tap a card, share your profile.** Create a profile, register an NFC card for it, write the card from your phone, and anyone who taps it gets your profile with a one-tap **Save contact** button.

> **About this repo:** this is a clean rebuild of my independent Quantum Card project as a readable, runnable reference implementation.

## How it works
```
NFC card ──tap──► /t/<code> (API) ──logs tap──► 302 redirect ──► /p/<slug> (React profile page)
                                                                    └─► Save contact (.vcf)
```
1. **Create a profile** in the React app: name, title, bio, contact details and links.
2. **Register a card.** The API generates a short, unguessable code and a tap URL.
3. **Write the card.** On Chrome for Android the app writes the tap URL to an NTAG213/215/216 tag with the **Web NFC** API. On other devices, copy the URL into any NFC writer app.
4. **Tap.** The phone opens the tap URL, the API logs the tap (for per-card tap counts) and redirects to the public profile.

Because the card stores a redirect code rather than the profile itself, you can edit your profile or move a card to a new profile without rewriting the tag.

## Tech
- **Frontend:** React 19, React Router, Vite, Web NFC API
- **Backend:** Python, FastAPI, Pydantic validation
- **Database:** SQL via SQLAlchemy (SQLite by default, PostgreSQL via `DATABASE_URL`)
- **Tests:** pytest (7 API tests)
- **Design:** Figma

## Project structure
```
backend/
  app/
    main.py      # REST API + /t/<code> tap redirect
    models.py    # Profile, Card, Tap tables
    schemas.py   # request/response validation
    vcard.py     # vCard 3.0 export
  tests/
frontend/
  src/
    pages/       # Home, Editor (cards + NFC writing), PublicProfile
    nfc.js       # Web NFC helper
    api.js
```

## Run it locally
```bash
# Backend (http://localhost:8000, docs at /docs)
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (http://localhost:5173)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Run the backend tests with `cd backend && pytest`.

### Testing real NFC taps
Phones need to reach the API, and Web NFC needs HTTPS. Deploy both parts, or tunnel them (e.g. with ngrok), then set:
- `PUBLIC_API_URL`: the API's public URL (used in tap URLs)
- `FRONTEND_URL`: the frontend's public URL (used for redirects and CORS)
- `VITE_API_URL`: the API URL in the frontend's `.env`

## API
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/profiles` | Create a profile |
| GET / PUT | `/api/profiles/{slug}` | Read / update a profile |
| GET | `/api/profiles/{slug}/vcard` | Download a .vcf contact |
| POST / GET | `/api/profiles/{slug}/cards` | Register / list cards (with tap counts) |
| DELETE | `/api/cards/{code}` | Remove a card |
| GET | `/t/{code}` | Tap URL written to the NFC tag |

## Roadmap
- Accounts and sign-in, so only the owner can edit a profile
- Profile photos and themes
- Tap analytics dashboard

## Author
Abhishek Reddy Mudiyala · [Portfolio](https://abhishekmudiyala.github.io/abhishek.rm.github.io/) · [LinkedIn](https://www.linkedin.com/in/abhishek-reddy-mudiyala)

