# ServiceIT – System obsługi serwisu komputerowego

Repozytorium aplikacji ServiceIT (projekt zaliczeniowy).
Zespół: Piotr Krasodomski, Karol Biszoff.

Strategia gałęzi: `main` (wersje wydane) ← `develop` (integracja) ← `feature/*` (nowe funkcje).
Każda zmiana trafia do `develop` przez Pull Request po Code Review drugiej osoby.

## Moduł uwierzytelniania (US01, US02)

| Metoda | Ścieżka | Opis |
|---|---|---|
| POST | /api/auth/register | rejestracja konta klienta |
| POST | /api/auth/login | logowanie, zwraca token JWT |
| POST | /api/auth/logout | wylogowanie (wymaga tokenu) |
| GET | /api/auth/me | dane zalogowanego użytkownika |

Uruchomienie (Node.js 22):

```bash
npm install
cp .env.example .env      # i wpisz własny JWT_SECRET
JWT_SECRET=twoj-sekret npm start
npm test                  # 10 testów automatycznych
```
