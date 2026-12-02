# Wigilia 2026 · Razem przy jednym stole

Strona do wspólnego planowania Wigilii na 16 osób: kto co przygotowuje, ilustrowany stół z potrawami,
ankieta „czy będę to jeść” i szacowanie, czy ilości wystarczą.

- **Hosting:** GitHub Pages (workflow `.github/workflows/deploy.yml`, każdy push na `main`).
- **Dane:** Firebase Firestore, projekt `wigilijna-uczta-2026`.
- **Dostęp:** wspólne hasło. Z hasła liczony jest hash SHA-256, który jest ścieżką danych w Firestore.
  Hasła ani hasha nie ma w repo; reguły są renderowane lokalnie z `firestore.rules.template`.

## Praca lokalna

```sh
npm install
npm run dev        # http://localhost:5173/wigilijnauczta/
npm test           # testy szacowania ilości i dopasowania ilustracji
```

## Hasło i reguły

```sh
npm run set-password    # pyta o hasło, zapisuje hash w .env.local (gitignored)
npm run deploy:rules    # renderuje firestore.rules i wdraża je na prywatne konto Firebase
```

Zmiana hasła = nowe, puste „wydarzenie” (stare dane zostają pod starym hashem, ale reguły przestają je wpuszczać).

## Ilustracje

Ilustracje potraw to własne SVG w `src/illustrations/draw.ts` (podgląd: `design/ilustracje.html`).
Aby podmienić dowolną na grafikę rastrową, wrzuć `src/illustrations/png/<klucz>.png` (lub `.webp`).

## Konfiguracja

Lista osób, kategorie, normy porcji i data są w `src/config.ts`.
