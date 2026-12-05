# Statystyki Zdrowia — Otwarte Dane Medyczne

Przejrzysty, niezależny interfejs open-source prezentujący publiczne statystyki medyczne z otwartych REST API (`api.nfz.gov.pl`).

🔗 **Wersja Live (GitHub Pages):** https://damiantomczyszyn.github.io/statystyki-api/

---

## Funkcjonalności

- **Statystyka Świadczenia** — wszystkie 5 katalogów (`1a` JGP, `1b` Świadczenia odrębne, `1c` Świadczenia do sumowania, `1d` Radioterapia, `1w` Wysokospecjalistyczne), wyszukiwanie ze słownikami, przełącznik lat (`2013–2024`), 4 zakładki (`Dane ogólne`, `Dane rozliczeniowe`, `Dane medyczne ICD-9/ICD-10`, `Analiza przekrojowa`), histogram czasu pobytu oraz podziały wg **16 OW NFZ** i rodzajów szpitali.
- **Statystyka Leki**:
  - **Refundacja apteczna** — filtry województw, zakresu dat, EAN/GTIN, grup ATC, wieku, płci i uprawnień `75+`, wykresy dwuosiowe (miesięczne i roczne), rankingi TOP 10.
  - **Programy lekowe** — zestawienie programów MZ i substancji czynnych, wysuwany panel szczegółów z dwupierścieniowymi wykresami demograficznymi.
  - **Chemioterapia** — koszty substancji czynnych, trendy czasowe i struktura demograficzna.
- **Eksplorator API Live** — wbudowany tester zapytań do wszystkich 4 publicznych usług REST NFZ i podgląd dziennika żądań.
- **Nowoczesny UX & WCAG 2.1**: efekty scrolla, glassmorphism, globalne wyszukiwanie `Ctrl+K`, eksport każdej tabeli do **CSV / JSON**, skalowanie czcionki (`A / A+ / A++`) oraz 5 motywów kolorystycznych (w tym 3 tryby wysokiego kontrastu WCAG).

## Publiczne źródła danych (Otwarte API NFZ)

Aplikacja łączy się bezpośrednio z publicznymi punktami końcowymi API NFZ (CORS `Access-Control-Allow-Origin: *`):

- Statystyki świadczeń: https://api.nfz.gov.pl/app-stat-api-jgp/
- Statystyki refundacji aptecznej: https://api.nfz.gov.pl/app-stat-api-ra/
- Statystyki leków w programach lekowych: https://api.nfz.gov.pl/app-stat-api-pl/
- Statystyki leków w chemioterapii: https://api.nfz.gov.pl/app-stat-api-ch/

W przypadku przekroczenia limitów API lub chwilowej niedostępności serwera źródłowego interfejs automatycznie korzysta z wbudowanego bufora przykładowych danych NFZ.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Build produkcyjny:

```bash
npm run build
```

## Informacja prawna i licencja

- **Kod źródłowy projektu:** udostępniany na licencji **MIT** (szczegóły w pliku `LICENSE`).
- **Źródło danych:** Narodowy Fundusz Zdrowia — Otwarte Dane (`api.nfz.gov.pl` / `dane.gov.pl`).
- Projekt jest **nieoficjalną** inicjatywą niezależną i nie jest powiązany ani afiliowany z Narodowym Funduszem Zdrowia.
- *Dane reprezentują wartości statystyczne i nie stanowią źródła informacji finansowej.*
