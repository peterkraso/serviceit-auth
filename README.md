# ServiceIT – System obsługi serwisu komputerowego

![CI/CD](https://github.com/TWOJ-LOGIN/serviceit-auth/actions/workflows/ci-cd.yml/badge.svg)

**ServiceIT** to aplikacja internetowa dla serwisu komputerowego. Klient zakłada konto, zgłasza usterkę
i śledzi status naprawy, serwisant prowadzi diagnostykę i naprawy, a administrator zarządza kontami
i przydziela zgłoszenia. Projekt zaliczeniowy z przedmiotu „Proces wytwarzania oprogramowania”.

Zespół: **Piotr Krasodomski** (Product Owner, backend, DevOps), **Karol Biszoff** (Scrum Master, frontend, QA).

To repozytorium zawiera **moduł uwierzytelniania (API)** – rejestrację, logowanie i wylogowanie (US01, US02).

## Architektura

```
Przeglądarka (React) ──HTTPS──► Nginx ──► API Node.js/Express ──► PostgreSQL
                                           │
                                           ├─ src/auth/authController.js  – obsługa żądań HTTP
                                           ├─ src/auth/validators.js      – walidacja danych wejściowych
                                           ├─ src/auth/authService.js     – logika: rejestracja, logowanie, JWT
                                           ├─ src/auth/userRepository.js  – dostęp do danych użytkowników
                                           ├─ src/auth/authMiddleware.js  – ochrona endpointów (requireAuth)
                                           └─ src/errorHandler.js         – centralna obsługa błędów
```

Warstwy zależą od siebie tylko w jedną stronę (kontroler → serwis → repozytorium). Serwis dostaje
repozytorium i konfigurację z zewnątrz (wstrzykiwanie zależności), dzięki czemu w testach używane
jest repozytorium w pamięci, a w docelowej wersji – PostgreSQL.

| Metoda | Ścieżka | Opis |
|---|---|---|
| GET | /health | stan aplikacji (monitoring, smoke testy) |
| POST | /api/auth/register | rejestracja konta klienta |
| POST | /api/auth/login | logowanie, zwraca token JWT (ważny 1 h) |
| POST | /api/auth/logout | wylogowanie, unieważnia token |
| GET | /api/auth/me | dane zalogowanego użytkownika |

## Technologie

Node.js 22, Express 5, bcryptjs (hashowanie haseł), jsonwebtoken (JWT); testy: node:test, Supertest, c8 (pokrycie);
jakość: ESLint 9 z eslint-plugin-sonarjs i eslint-plugin-security, Prettier; CI/CD: GitHub Actions.

## Wymagania środowiskowe

- Node.js **22** lub nowszy, npm 10+
- Git
- system: Windows, macOS lub Linux (skrypty z katalogu `scripts/` wymagają powłoki bash – na Windows Git Bash lub WSL)

## Instalacja i uruchomienie

```bash
git clone https://github.com/TWOJ-LOGIN/serviceit-auth.git
cd serviceit-auth
npm install
cp .env.example .env          # uzupełnij JWT_SECRET własnym długim losowym ciągiem
JWT_SECRET=twoj-sekret npm start
```

API działa pod adresem `http://localhost:3000` (sprawdzenie: `curl http://localhost:3000/health`).

| Zmienna | Opis | Domyślnie |
|---|---|---|
| `JWT_SECRET` | sekret podpisu tokenów – **wymagany**, bez niego aplikacja nie startuje | – |
| `PORT` | port serwera | 3000 |
| `JWT_EXPIRES_IN` | czas ważności tokenu | 1h |
| `BCRYPT_SALT_ROUNDS` | koszt hashowania haseł | 12 |

## Testy

```bash
npm test                 # wszystkie testy (17)
npm run test:coverage    # testy z raportem pokrycia i progiem 80% linii / 75% gałęzi
npm run lint             # analiza statyczna ESLint (0 błędów i 0 ostrzeżeń)
./scripts/ci-local.sh    # cały pipeline CI/CD lokalnie
```

## Proces CI/CD

Plik `.github/workflows/ci-cd.yml` uruchamia się przy każdym push na `develop`, `feature/**`, `release/**`
oraz przy Pull Requestach do `develop` i `main`.

| Etap | Co robi | Blokuje dalsze etapy |
|---|---|---|
| 01 Commit / Push | uruchomienie pipeline | – |
| 02 Build | `npm ci`, sprawdzenie składni wszystkich plików | tak |
| 03 Testy automatyczne | testy z progiem pokrycia | tak |
| 04 Quality Gate | ESLint (0 błędów, 0 ostrzeżeń), `npm audit` bez podatności high | tak |
| 05 Artefakt | paczka `serviceit-api-<wersja>-<commit>.tar.gz` | tak |
| 06 Deployment | wdrożenie paczki na środowisko testowe + smoke test | – |

Etapy 05 i 06 wykonują się **tylko wtedy, gdy testy i Quality Gate zakończą się sukcesem**. Gałęzie `develop`
i `main` są chronione – merge wymaga zielonego pipeline i akceptacji Code Review drugiej osoby.

Strategia gałęzi: `main` (wersje wydane) ← `develop` (integracja) ← `feature/*` (nowe funkcje).
Commity w konwencji Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `ci:`, `chore:`.

## Standardy jakości kodu

- Clean Code, KISS, DRY, SOLID; nazwy opisujące zamiar, funkcje do 40 linii, złożoność cyklomatyczna do 8.
- Formatowanie Prettier (`.prettierrc`), reguły ESLint w `eslint.config.js` – kod z ostrzeżeniami nie przechodzi pipeline.
- Każde wejście od użytkownika jest walidowane w `validators.js`; błędy rzucane jako klasy z `errors.js`.
- Brak haseł i sekretów w kodzie i testach – konfiguracja wyłącznie przez zmienne środowiskowe, `.env` jest w `.gitignore`.
- Każda zmiana przez Pull Request z Code Review według listy kontrolnej zespołu (10 punktów).
- Pokrycie testami logiki biznesowej min. 70% (wymaganie NF07), w CI próg 80% linii.

## Znane ograniczenia

- Użytkownicy przechowywani są w pamięci (`InMemoryUserRepository`) – po restarcie dane znikają; implementacja dla PostgreSQL jest zaplanowana.
- Lista unieważnionych tokenów jest w pamięci jednego procesu – przy kilku instancjach API potrzebny będzie wspólny magazyn (np. Redis).
- Brak ograniczenia liczby prób logowania (rate limiting) – zaplanowane przed wdrożeniem produkcyjnym.
- Brak resetu hasła i potwierdzania adresu e-mail (poza zakresem MVP).
- Moduł zawiera tylko API – interfejs użytkownika (React) jest w osobnym repozytorium frontendu.
