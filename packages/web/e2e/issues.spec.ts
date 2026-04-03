import { test, expect } from '@playwright/test';

test.describe('Issue Tracker UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/workspace/my-workspace/issues');
    await page.waitForResponse((res) =>
      res.url().includes('/api/workspaces') && res.url().includes('/issues') && res.status() === 200,
    );
    await expect(page.locator('[role="row"]').first()).toBeVisible();
  });

  test('1. 페이지 로딩 — 레이아웃과 이슈 목록이 렌더링된다', async ({ page }) => {
    await expect(page.locator('text=Tracker')).toBeVisible();
    await expect(page.locator('text=All Issues')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Issues' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New Issue' })).toBeVisible();

    const count = await page.locator('[role="row"]').count();
    expect(count).toBeGreaterThanOrEqual(10);
  });

  test('2. 이슈 목록 — 식별자, 제목, 레이블이 표시된다', async ({ page }) => {
    await expect(page.getByText('ENG-1', { exact: true })).toBeVisible();
    await expect(page.getByText('Set up CI/CD pipeline', { exact: true })).toBeVisible();
    await expect(page.getByText('Feature').first()).toBeVisible();
    await expect(page.getByText('Bug').first()).toBeVisible();
  });

  test('3. 이슈 생성 — "New Issue" 버튼으로 다이얼로그 열기 및 생성', async ({ page }) => {
    const countBefore = await page.locator('[role="row"]').count();
    await page.getByRole('button', { name: 'New Issue' }).click();
    await expect(page.locator('dialog[open]')).toBeVisible();

    const uniqueTitle = `E2E Issue ${Date.now()}`;
    await page.fill('input[placeholder="Issue title"]', uniqueTitle);
    await page.getByRole('button', { name: 'Create Issue' }).click();
    await expect(page.locator('dialog[open]')).not.toBeVisible();
    await expect(page.locator('[role="row"]')).toHaveCount(countBefore + 1, { timeout: 3000 });
  });

  test('4. 키보드 단축키 "C" — 이슈 생성 다이얼로그가 열린다', async ({ page }) => {
    await page.keyboard.press('c');
    await expect(page.locator('dialog[open]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'New Issue' })).toBeVisible();
    // Close via Cancel button instead of ambiguous close icon
    await page.locator('dialog[open]').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('dialog[open]')).not.toBeVisible();
  });

  test('5. 이슈 상세 — 이슈 클릭 시 디테일 패널이 열린다', async ({ page }) => {
    await page.locator('[role="row"]').first().click();
    await expect(page.locator('span[class*="metaLabel"]:has-text("Status")')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('span[class*="metaLabel"]:has-text("Priority")')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete Issue' })).toBeVisible();
    await page.click('[aria-label="Close detail"]');
  });

  test('6. 이슈 상세 — 인라인 제목 편집', async ({ page }) => {
    await page.locator('[role="row"]').first().click();
    await expect(page.locator('span[class*="metaLabel"]:has-text("Status")')).toBeVisible({ timeout: 3000 });
    const detailBody = page.locator('div[class*="body"]');
    const detailTitle = detailBody.locator('h1');
    const originalTitle = await detailTitle.textContent();
    await detailTitle.click();
    const titleInput = page.locator('input[class*="titleInput"]');
    await expect(titleInput).toBeVisible();
    await titleInput.fill('Renamed By E2E');
    await titleInput.press('Enter');
    await expect(detailBody.locator('h1:has-text("Renamed By E2E")')).toBeVisible();
    // Restore
    await detailBody.locator('h1').click();
    await page.locator('input[class*="titleInput"]').fill(originalTitle ?? 'Restored');
    await page.locator('input[class*="titleInput"]').press('Enter');
  });

  test('7. 상태 필터 — 드롭다운으로 필터링', async ({ page }) => {
    // Status filter is now the second select (after search input)
    const statusFilter = page.locator('header select').first();
    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/issues') && res.url().includes('status=todo') && res.status() === 200,
      { timeout: 5000 },
    );
    await statusFilter.selectOption('todo');
    await responsePromise;
    const count = await page.locator('[role="row"]').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(12);
  });

  test('8. 프로젝트 필터 — 드롭다운으로 프로젝트별 필터링', async ({ page }) => {
    // Project filter is now the 3rd select (status, priority, project)
    const projectFilter = page.locator('header select').nth(2);
    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/issues') && res.url().includes('projectId=') && res.status() === 200,
      { timeout: 5000 },
    );
    await projectFilter.selectOption({ index: 1 });
    await responsePromise;
    const count = await page.locator('[role="row"]').count();
    expect(count).toBeGreaterThan(0);
  });

  test('9. 커맨드 팔레트 — Cmd+K로 열기, 검색, 선택', async ({ page }) => {
    await page.keyboard.press('Meta+k');
    const palette = page.locator('dialog[open]');
    await expect(palette).toBeVisible();
    const searchInput = palette.locator('input');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('auth');
    await expect(palette.getByText('Implement authentication flow')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).not.toBeVisible();
  });

  test('10. 이슈 삭제 — 삭제 확인 다이얼로그 포함', async ({ page }) => {
    const countBefore = await page.locator('[role="row"]').count();
    await page.locator('[role="row"]').first().click();
    await expect(page.getByRole('button', { name: 'Delete Issue' })).toBeVisible({ timeout: 3000 });

    // Click Delete — should open confirmation dialog
    await page.getByRole('button', { name: 'Delete Issue' }).click();
    await expect(page.getByRole('heading', { name: 'Delete Issue' })).toBeVisible();
    await expect(page.locator('text=cannot be undone')).toBeVisible();

    // Confirm delete
    await page.locator('dialog[open]').getByRole('button', { name: 'Delete' }).click();
    await page.waitForTimeout(500);
    const countAfter = await page.locator('[role="row"]').count();
    expect(countAfter).toBeLessThan(countBefore);
  });

  // ===== 새 기능 테스트 =====

  test('11. 텍스트 검색 — 검색어 입력으로 이슈 필터링', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Search issues..."]');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('auth');
    await page.waitForResponse(
      (res) => res.url().includes('search=auth') && res.status() === 200,
      { timeout: 5000 },
    );
    const count = await page.locator('[role="row"]').count();
    expect(count).toBe(1);
  });

  test('12. 우선순위 필터 — 드롭다운으로 필터링', async ({ page }) => {
    const priorityFilter = page.locator('header select').nth(1);
    const p = page.waitForResponse(
      (res) => res.url().includes('priority=1') && res.status() === 200,
      { timeout: 5000 },
    );
    await priorityFilter.selectOption('1');
    await p;
    const count = await page.locator('[role="row"]').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(12);
  });

  test('13. 정렬 — 정렬 드롭다운으로 순서 변경', async ({ page }) => {
    const sortSelect = page.locator('header select').last();
    const p = page.waitForResponse(
      (res) => res.url().includes('sort=title') && res.url().includes('order=asc') && res.status() === 200,
      { timeout: 5000 },
    );
    await sortSelect.selectOption('title,asc');
    await p;
    // First issue should be alphabetically first
    const firstTitle = await page.locator('[role="row"]').first().locator('span[class*="title"]').textContent();
    expect(firstTitle).toBeTruthy();
  });

  test('14. URL 동기화 — 필터 변경이 URL에 반영된다', async ({ page }) => {
    const statusFilter = page.locator('header select').first();
    await statusFilter.selectOption('todo');
    await page.waitForTimeout(500);
    expect(page.url()).toContain('status=todo');

    // Navigate to the URL directly
    const currentUrl = page.url();
    await page.goto(currentUrl);
    await page.waitForResponse((res) => res.url().includes('status=todo') && res.status() === 200);
    await expect(page.locator('[role="row"]').first()).toBeVisible();
  });

  test('15. 사이드바 — 프로젝트 목록이 표시되고 클릭으로 필터링', async ({ page }) => {
    // Project list in sidebar
    await expect(page.locator('aside span[class*="projectName"]:has-text("Engineering")')).toBeVisible();
    await expect(page.locator('aside span[class*="projectName"]:has-text("Design")')).toBeVisible();

    // Click a project to filter
    await page.locator('aside button:has-text("Engineering")').first().click();
    await page.waitForResponse(
      (res) => res.url().includes('projectId=') && res.status() === 200,
      { timeout: 5000 },
    );
    expect(page.url()).toContain('projectId=');
  });

  test('16. 테마 전환 — Light mode 토글', async ({ page }) => {
    const toggle = page.locator('button[aria-label*="Switch to"]');
    await expect(toggle).toBeVisible();
    await toggle.click();
    const theme = await page.locator('html').getAttribute('data-theme');
    expect(theme).toBe('light');
    // Toggle back
    await toggle.click();
    const themeDark = await page.locator('html').getAttribute('data-theme');
    expect(themeDark).toBe('dark');
  });

  test('17. 키보드 단축키 도움말 — ? 키로 모달 열기', async ({ page }) => {
    await page.keyboard.press('?');
    await expect(page.getByRole('heading', { name: 'Keyboard Shortcuts' })).toBeVisible();
    const dialog = page.locator('dialog[open]');
    await expect(dialog.locator('text=Create new issue')).toBeVisible();
    await expect(dialog.locator('text=Open command palette')).toBeVisible();
  });

  test('18. 레이블 편집 — 이슈 상세에서 레이블 추가/제거', async ({ page }) => {
    await page.locator('[role="row"]').first().click();
    await expect(page.locator('span[class*="metaLabel"]:has-text("Labels")')).toBeVisible({ timeout: 3000 });

    // Open label picker
    await page.click('[aria-label="Edit labels"]');
    await expect(page.locator('button[class*="labelOption"]').first()).toBeVisible();

    // Toggle a label — set up listener before clicking
    const firstLabel = page.locator('button[class*="labelOption"]').first();
    const patchPromise = page.waitForResponse(
      (res) => res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 5000 },
    );
    await firstLabel.click();
    await patchPromise;
  });

  test('19. 삭제 확인 — Cancel 버튼으로 삭제 취소', async ({ page }) => {
    const countBefore = await page.locator('[role="row"]').count();
    await page.locator('[role="row"]').first().click();
    await expect(page.getByRole('button', { name: 'Delete Issue' })).toBeVisible({ timeout: 3000 });
    await page.getByRole('button', { name: 'Delete Issue' }).click();
    await expect(page.getByRole('heading', { name: 'Delete Issue' })).toBeVisible();

    // Cancel
    await page.locator('dialog[open]').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('dialog[open]')).not.toBeVisible({ timeout: 3000 });

    // Count should be same
    const countAfter = await page.locator('[role="row"]').count();
    expect(countAfter).toBe(countBefore);
  });

  // ===== 키보드 단축키 (추가) =====

  test('20. 키보드 S — 활성 이슈 상태 순환', async ({ page }) => {
    const grid = page.locator('[role="grid"]');
    await grid.focus();
    await page.keyboard.press('j'); // activate first
    const patchPromise = page.waitForResponse(
      (res) => res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 5000 },
    );
    await page.keyboard.press('s');
    await patchPromise;
  });

  test('21. 키보드 P — 활성 이슈 우선순위 순환', async ({ page }) => {
    const grid = page.locator('[role="grid"]');
    await grid.focus();
    await page.keyboard.press('j');
    const patchPromise = page.waitForResponse(
      (res) => res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 5000 },
    );
    await page.keyboard.press('p');
    await patchPromise;
  });

  test('22. 키보드 X — 활성 이슈 선택 토글', async ({ page }) => {
    const grid = page.locator('[role="grid"]');
    await grid.focus();
    await page.keyboard.press('j');
    await page.keyboard.press('x');
    // Bulk action bar should appear
    await expect(page.locator('text=1 selected')).toBeVisible();
    // Toggle off
    await page.keyboard.press('x');
    await expect(page.locator('text=1 selected')).not.toBeVisible();
  });

  test('23. 키보드 F — 검색 입력 포커스', async ({ page }) => {
    await page.keyboard.press('f');
    const searchInput = page.locator('input[placeholder="Search issues..."]');
    await expect(searchInput).toBeFocused();
  });

  test('24. 키보드 1-5 — 활성 이슈 상태 빠른 변경', async ({ page }) => {
    const grid = page.locator('[role="grid"]');
    await grid.focus();
    await page.keyboard.press('j');
    const patchPromise = page.waitForResponse(
      (res) => res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 5000 },
    );
    await page.keyboard.press('2'); // Set to Todo
    await patchPromise;
  });

  test('25. 벌크 액션 바 — 다중 선택 시 상태/우선순위 일괄 변경', async ({ page }) => {
    // Select two issues via checkbox
    const firstCheckbox = page.locator('[role="row"]').first().locator('button').first();
    const secondCheckbox = page.locator('[role="row"]').nth(1).locator('button').first();
    await firstCheckbox.click();
    await secondCheckbox.click();

    // Bulk bar should show
    await expect(page.locator('text=2 selected')).toBeVisible();

    // Change status via bulk action
    const statusSelect = page.locator('select:has(option:has-text("Set status..."))');
    const patchPromise = page.waitForResponse(
      (res) => res.request().method() === 'PATCH' && res.status() === 200,
      { timeout: 5000 },
    );
    await statusSelect.selectOption('done');
    await patchPromise;

    // Clear selection
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.locator('text=2 selected')).not.toBeVisible();
  });

  test('26. 키보드 단축키 도움말 — 모든 단축키 표시', async ({ page }) => {
    await page.keyboard.press('?');
    const dialog = page.locator('dialog[open]');
    await expect(dialog.locator('text=Cycle status on active issue')).toBeVisible();
    await expect(dialog.locator('text=Cycle priority on active issue')).toBeVisible();
    await expect(dialog.locator('text=Toggle select on active issue')).toBeVisible();
    await expect(dialog.locator('text=Focus search input')).toBeVisible();
    await expect(dialog.locator('text=Delete selected issues')).toBeVisible();
  });
});
