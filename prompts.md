# Prompts do generowania testów Playwright

Zbiór gotowych promptów do tworzenia testów automatycznych dla projektu **AI-Playwright** z aplikacją **GAD GUI API Demo**.

---

## Ogólne wskazówki

> Uzupełnij `[...]` własnymi danymi przed użyciem prompta.

---

## 1. Tworzenie nowego testu E2E

```
Napisz test Playwright w TypeScript, który:
- Otwiera stronę [URL]
- Wykonuje kroki: [opis kroków]
- Asertuje, że [oczekiwany wynik]

Użyj wzorców Page Object Model jeśli test ma więcej niż 5 kroków.
Dodaj odpowiednie selektory getByRole / getByLabel / getByText.
```

---

## 2. Test formularza

```
Napisz test Playwright, który wypełnia formularz na stronie [URL]:
- Pola do wypełnienia: [nazwy pól i wartości]
- Kliknij przycisk [nazwa przycisku]
- Sprawdź, czy po wysłaniu formularza pojawia się komunikat [oczekiwany komunikat]

Używaj locatorów getByLabel() dla pól formularza.
```

---

## 3. Test API (request)

```
Napisz test Playwright API w TypeScript, który:
- Wysyła żądanie [GET/POST/PUT/DELETE] do endpointu [URL]
- Nagłówki: [nagłówki, np. Authorization]
- Body (jeśli POST/PUT): [treść]
- Asertuje status kod [np. 200/201]
- Asertuje, że odpowiedź zawiera [oczekiwane pola/wartości]
```

---

## 4. Test logowania

```
Napisz test Playwright, który:
- Przechodzi na stronę logowania [URL]
- Wpisuje email: [email] i hasło: [hasło]
- Klika przycisk logowania
- Weryfikuje, że użytkownik jest zalogowany (np. widoczny element [element po zalogowaniu])

Zapisz stan sesji do pliku storageState, aby inne testy mogły go ponownie wykorzystać.
```

---

## 5. Page Object Model (POM)

```
Stwórz klasę Page Object Model w TypeScript dla strony [nazwa strony] dostępnej pod [URL].
Klasa powinna:
- Przechowywać locatory jako prywatne pola readonly
- Zawierać metody: [lista metod, np. login(), fillForm(), submit()]
- Być zgodna ze wzorcem używanym w Playwright (konstruktor przyjmuje Page)
```

---

## 6. Fixture / hook pomocniczy

```
Stwórz Playwright fixture w TypeScript, który:
- [Opis działania, np. "loguje użytkownika przed każdym testem"]
- Udostępnia [opis udostępnianego obiektu/danych] jako parametr testu
- Jest gotowy do użycia w pliku testowym poprzez destructuring: { [nazwaFixture] }
```

---

## 7. Debugowanie niedziałającego testu

```
Poniższy test Playwright nie działa poprawnie:

[wklej kod testu]

Błąd lub niepoprawne zachowanie: [opis problemu]

Zidentyfikuj przyczynę i zaproponuj poprawkę. Wyjaśnij, co było nie tak.
```

---

## 8. Refaktoryzacja testu

```
Zrefaktoryzuj poniższy test Playwright, aby:
- Wyeliminować powtarzający się kod
- Zastosować Page Object Model
- Poprawić czytelność i maintainability
- Zachować tę samą logikę testową

[wklej kod do refaktoryzacji]
```

---

## 9. Testy danych (data-driven)

```
Napisz testy Playwright oparte na danych (data-driven) dla [opisz scenariusz].
Dane testowe:
[tabela lub lista danych wejściowych i oczekiwanych wyników]

Użyj test.each() lub pętli do iteracji po danych.
```

---

## 10. Snapshot / Visual Testing

```
Napisz test Playwright, który:
- Otwiera stronę [URL]
- Wykonuje akcje: [opcjonalne kroki przed screenshotem]
- Robi screenshot elementu [selektor] lub całej strony
- Porównuje z zapisanym snapshotem (toMatchSnapshot)

Dodaj threshold tolerancji: [np. 0.1]
```

---

## Szybkie podpowiedzi (one-liners)

| Cel | Prompt |
|-----|--------|
| Selektor dla przycisku | `Podaj najlepszy locator Playwright dla przycisku o tekście "[tekst]"` |
| Czekanie na element | `Jak czekać na pojawienie się elementu [selektor] w Playwright?` |
| Obsługa popupu | `Napisz kod Playwright obsługujący popup/dialog z tekstem "[tekst]"` |
| Mockowanie API | `Zamockuj endpoint [URL] w Playwright, zwracając [odpowiedź]` |
| Intercept request | `Przechwyć żądanie do [URL] i zmodyfikuj odpowiedź w Playwright` |
| Testy mobilne | `Uruchom test Playwright na emulacji urządzenia mobilnego [np. iPhone 13]` |

---

## Konfiguracja projektu

Projekt używa:
- **Base URL**: `http://localhost:3000`
- **Aplikacja**: GAD GUI API Demo (`gad-gui-api-demo/`)
- **Config**: [playwright.config.ts](playwright.config.ts)
- **Testy**: katalog `tests/`

---

## Plan testów: Tic-Tac-Toe z Botem (GAD GUI API Demo)

Dedykowane prompty do testowania gry "Kółko i Krzyżyk" dostępnej pod `baseURL`.
Adres gry: `/games/tic-tac-toe-bot-api.html` (zdefiniowany w configu).

### 1. Weryfikacja stanu początkowego

```
Napisz test Playwright sprawdzający stan początkowy gry Tic-Tac-Toe:
- Otwórz stronę "/" (użyj baseURL)
- Sprawdź tytuł strony ("GAD | Game: Tic Tac Toe (vs Bot API)")
- Sprawdź widoczność planszy (locator '.board')
- Upewnij się, że wszystkie 9 pól (.cell) są puste i mają klasę .disabled przed startem
- Sprawdź, czy przycisk "Start" (#start-button) jest widoczny
- Sprawdź, czy wyniki gracza X (#player-x-score) i O (#player-o-score) wynoszą 0
```

### 2. Rozgrywka podstawowa (Ruch gracza i odpowiedź bota)

```
Napisz test Playwright symulujący prostą rozgrywkę:
- Kliknij przycisk "Start"
- Kliknij w środkowe pole (data-row="1" data-col="1")
- Sprawdź, czy w klikniętym polu pojawił się "X" (tekst lub klasa)
- Poczekaj na ruch bota (niech test czeka aż pojawi się element "O" na planszy)
- Potwierdź, że liczba wypełnionych pól wynosi 2
```

### 3. Mockowanie API Bota (kontrolowana rozgrywka)

Gra komunikuje się z API (prawdopodobnie `/api/bot/move`). Aby przetestować wygraną, należy zamockować odpowiedź bota.

```
Napisz test Playwright z mockowaniem API dla Tic-Tac-Toe:
- Użyj `page.route` do przechwycenia żądania ruchu bota
- Zamockuj odpowiedź tak, aby bot zawsze wybierał pierwsze wolne pole
- Przeprowadź scenariusz, w którym gracz wygrywa w 3 ruchach (ustawiając X w linii)
- Zweryfikuj, że po wygranej pojawia się komunikat o zwycięstwie gracza X
- Sprawdź, czy wynik gracza X zwiększył się o 1
```

### 4. Restart gry i sesja

```
Napisz test sprawdzający restart gry:
- Rozpocznij grę i wykonaj ruch
- Kliknij "Stop" (jeśli dostępny) lub odśwież stronę
- Sprawdź, czy stan gry się zresetował (pola puste)
- Przetestuj przycisk czyszczenia sesji (ikona kosza, #clear-session-button) - czy resetuje wyniki do 0
```

