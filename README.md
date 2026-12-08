# Szyfr Cezara

Responsywna, edukacyjna strona o szyfrze Cezara z działającym mechanizmem szyfrowania i odszyfrowywania.

## Uruchomienie

Otwórz plik `index.html` w przeglądarce lub wystaw katalog lokalnym serwerem:

```bash
cd szyfr-cezara
python -m http.server 8000
```

Następnie otwórz `http://localhost:8000`.

## Funkcje

- historia i zasada działania szyfru,
- przykład szyfrowania,
- ustawiany klucz przesunięcia od -25 do 25,
- szyfrowanie i odszyfrowywanie polskich oraz angielskich znaków,
- zachowywanie spacji i znaków interpunkcyjnych,
- mapa alfabetu aktualizująca się wraz ze zmianą klucza,
- kopiowanie wyniku,
- responsywna nawigacja, animacje przewijania i obsługa `prefers-reduced-motion`.
