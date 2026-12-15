PROFILE = {
    "slug": "jane-doe",
    "name": "Jane Doe",
    "title": "Engineer",
    "company": "Acme",
    "email": "jane@example.com",
    "links": [{"label": "LinkedIn", "url": "https://linkedin.com/in/jane"}],
}


def test_create_and_get_profile(client):
    assert client.post("/api/profiles", json=PROFILE).status_code == 201
    body = client.get("/api/profiles/jane-doe").json()
    assert body["name"] == "Jane Doe"
    assert body["links"][0]["label"] == "LinkedIn"


def test_duplicate_slug_rejected(client):
    client.post("/api/profiles", json=PROFILE)
    assert client.post("/api/profiles", json=PROFILE).status_code == 409


def test_invalid_slug_rejected(client):
    assert client.post("/api/profiles", json={**PROFILE, "slug": "Bad Slug!"}).status_code == 422


def test_update_profile(client):
    client.post("/api/profiles", json=PROFILE)
    res = client.put("/api/profiles/jane-doe", json={**PROFILE, "title": "Lead Engineer"})
    assert res.json()["title"] == "Lead Engineer"


def test_card_tap_logs_and_redirects(client):
    client.post("/api/profiles", json=PROFILE)
    card = client.post("/api/profiles/jane-doe/cards", json={"label": "Blue card"}).json()
    assert card["tap_url"].endswith(f"/t/{card['code']}")

    res = client.get(f"/t/{card['code']}", follow_redirects=False)
    assert res.status_code == 302
    assert res.headers["location"].endswith("/p/jane-doe")

    [listed] = client.get("/api/profiles/jane-doe/cards").json()
    assert listed["tap_count"] == 1


def test_unknown_card_404(client):
    assert client.get("/t/nope", follow_redirects=False).status_code == 404


def test_vcard(client):
    client.post("/api/profiles", json=PROFILE)
    res = client.get("/api/profiles/jane-doe/vcard")
    assert res.headers["content-type"].startswith("text/vcard")
    assert "FN:Jane Doe" in res.text
    assert "EMAIL;TYPE=INTERNET:jane@example.com" in res.text
