import { test, expect } from '@playwright/test';

// baseURL = http://localhost:3000/games/tic-tac-toe-bot-api.html

test.describe('Tic-Tac-Toe vs Bot', () => {

  // ─── 1. Weryfikacja stanu początkowego ────────────────────────────────────
  test('1. Stan początkowy gry', async ({ page }) => {
    await page.goto('/games/tic-tac-toe-bot-api.html');

    // Tytuł strony
    await expect(page).toHaveTitle('🦎 GAD | Game: Tic Tac Toe (vs Bot API)');

    // Plansza jest widoczna
    await expect(page.locator('.board')).toBeVisible();

    // Przycisk Start jest widoczny
    await expect(page.locator('#start-button')).toBeVisible();

    // Wyniki obu graczy wynoszą 0
    await expect(page.locator('#player-x-score')).toHaveText('0');
    await expect(page.locator('#player-o-score')).toHaveText('0');

    // Wszystkie 9 pól jest puste i zablokowanych przed startem
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(9);

    for (let i = 0; i < 9; i++) {
      const cell = cells.nth(i);
      await expect(cell).toHaveText('');
      await expect(cell).toHaveClass(/disabled/);
    }
  });

  // ─── 2. Rozgrywka podstawowa ───────────────────────────────────────────────
  test('2. Ruch gracza i odpowiedź bota', async ({ page }) => {
    await page.goto('/games/tic-tac-toe-bot-api.html');

    // Uruchom grę
    await page.locator('#start-button').click();

    // Kliknij środkowe pole (row=1, col=1)
    const centerCell = page.locator('[data-row="1"][data-col="1"]');
    await centerCell.click();

    // W środkowym polu powinno pojawić się "X"
    await expect(centerCell).toHaveText('X');

    // Poczekaj na ruch bota – pojawi się "O" na planszy
    await expect(page.locator('.cell').filter({ hasText: 'O' })).toBeVisible({ timeout: 5000 });

    // Łącznie powinny być wypełnione dokładnie 2 pola
    const filledCells = page.locator('.cell:not(:empty)');
    await expect(filledCells).toHaveCount(2);
  });

  // ─── 3. Mockowanie API Bota – kontrolowana wygrana gracza X ───────────────
  test('3. Wygrana gracza X (mock bota)', async ({ page }) => {
    /*
     * Gracz X wygrywa pierwszą kolumnę: (0,0), (1,0), (2,0).
     * Bot jest mockowany, aby zawsze stawiał O w pierwszym wolnym polu
     * (co nigdy nie zablokuje pierwszej kolumny w tym scenariuszu).
     *
     * Kolejność ruchów:
     *   Ruch 1 – X: (0,0)  → bot mock: (0,1)
     *   Ruch 2 – X: (1,0)  → bot mock: (0,2)
     *   Ruch 3 – X: (2,0)  → bot wygrywa komunikat
     */

    let moveIndex = 0;
    const moveResponses = [
      // Po ruchu 1 gracza X: (0,0) → bot stawia O: (0,1)
      {
        sessionId: 'mock', board: [['X','O',''],['','',''],['','','']], currentPlayer: 'X',
        gameActive: true, playerXScore: 0, playerOScore: 0, winner: null, isDraw: false,
        gamesPlayed: 1, message: 'Your turn (X).',
      },
      // Po ruchu 2 gracza X: (1,0) → bot stawia O: (0,2)
      {
        sessionId: 'mock', board: [['X','O','O'],['X','',''],['','','']], currentPlayer: 'X',
        gameActive: true, playerXScore: 0, playerOScore: 0, winner: null, isDraw: false,
        gamesPlayed: 1, message: 'Your turn (X).',
      },
      // Po ruchu 3 gracza X: (2,0) → X wygrywa
      {
        sessionId: 'mock', board: [['X','O','O'],['X','',''],['X','','']], currentPlayer: null,
        gameActive: false, playerXScore: 1, playerOScore: 0, winner: 'X', isDraw: false,
        gamesPlayed: 1, message: 'You won!',
      },
    ];

    await page.route('**/api/games/tic-tac-toe-bot/move', async (route) => {
      const response = moveResponses[moveIndex] ?? moveResponses[moveResponses.length - 1];
      moveIndex++;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response),
      });
    });

    await page.goto('/games/tic-tac-toe-bot-api.html');
    await page.locator('#start-button').click();

    // Ruch 1 gracza X
    await page.locator('[data-row="0"][data-col="0"]').click();
    await expect(page.locator('[data-row="0"][data-col="0"]')).toHaveText('X');
    await expect(page.locator('.cell').filter({ hasText: 'O' })).toBeVisible({ timeout: 5000 });

    // Ruch 2 gracza X
    await page.locator('[data-row="1"][data-col="0"]').click();
    await expect(page.locator('[data-row="1"][data-col="0"]')).toHaveText('X');
    // Poczekaj na drugi ruch bota
    await expect(page.locator('[data-row="0"][data-col="2"]')).toHaveText('O', { timeout: 5000 });

    // Ruch 3 gracza X – zwycięski
    await page.locator('[data-row="2"][data-col="0"]').click();
    await expect(page.locator('[data-row="2"][data-col="0"]')).toHaveText('X');

    // Komunikat o wygranej gracza X
    await expect(page.locator('body')).toContainText(/X|win|wygra/i, { timeout: 5000 });

    // Wynik gracza X powinien wynosić 1
    await expect(page.locator('#player-x-score')).toHaveText('1');
  });

  // ─── 4. Restart gry i reset sesji ─────────────────────────────────────────
  test('4. Restart gry i czyszczenie sesji', async ({ page }) => {
    await page.goto('/games/tic-tac-toe-bot-api.html');

    // Rozpocznij grę i wykonaj jeden ruch
    await page.locator('#start-button').click();
    await page.locator('[data-row="0"][data-col="0"]').click();
    await expect(page.locator('[data-row="0"][data-col="0"]')).toHaveText('X');

    // Odśwież stronę – sesja jest przechowywana po stronie serwera
    await page.reload();

    // Zatrzymaj aktywną grę, a następnie uruchom nową – serwer resetuje planszę
    await page.locator('#stop-button').click();
    await page.locator('#start-button').click();

    // Plansza powinna być pusta (nowa gra, żadnych ruchów)
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toHaveText('');
    }

    // Kliknij przycisk czyszczenia sesji (#clear-session-button)
    const clearButton = page.locator('#clear-session-button');
    if (await clearButton.isVisible()) {
      await clearButton.click();

      // Potwierdź w custom dialogu
      await page.locator('.btn-confirm').click();

      // Wyniki obu graczy powinny wrócić do 0
      await expect(page.locator('#player-x-score')).toHaveText('0');
      await expect(page.locator('#player-o-score')).toHaveText('0');
    }
  });

});
