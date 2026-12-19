export type PreviousLetterStatus = 'kept' | 'removed';
export type CurrentLetterStatus = 'kept' | 'added' | 'replaced';

export interface PreviousLetter {
  char: string;
  status: PreviousLetterStatus;
}

export interface CurrentLetter {
  char: string;
  status: CurrentLetterStatus;
}

export interface WordDiff {
  previous: PreviousLetter[];
  current: CurrentLetter[];
}

type EditOperation =
  | { type: 'keep'; previousIndex: number; currentIndex: number }
  | { type: 'remove'; previousIndex: number }
  | { type: 'add'; currentIndex: number };

/**
 * 用最长公共子序列找出“保留、移除、新增”的字母。
 * 连续的移除 + 新增会配成一组，前端用橙色表现“替换”，单独的新增用绿色。
 */
export function diffWords(previous: string, current: string): WordDiff {
  const previousChars = Array.from(previous);
  const currentChars = Array.from(current);
  const previousLower = previousChars.map((char) => char.toLowerCase());
  const currentLower = currentChars.map((char) => char.toLowerCase());
  const previousLength = previousChars.length;
  const currentLength = currentChars.length;

  const table: number[][] = Array.from({ length: previousLength + 1 }, () =>
    Array.from({ length: currentLength + 1 }, () => 0),
  );

  for (let i = previousLength - 1; i >= 0; i -= 1) {
    for (let j = currentLength - 1; j >= 0; j -= 1) {
      table[i][j] =
        previousLower[i] === currentLower[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const operations: EditOperation[] = [];
  let i = 0;
  let j = 0;

  while (i < previousLength && j < currentLength) {
    if (previousLower[i] === currentLower[j]) {
      operations.push({ type: 'keep', previousIndex: i, currentIndex: j });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      operations.push({ type: 'remove', previousIndex: i });
      i += 1;
    } else {
      operations.push({ type: 'add', currentIndex: j });
      j += 1;
    }
  }

  while (i < previousLength) {
    operations.push({ type: 'remove', previousIndex: i });
    i += 1;
  }
  while (j < currentLength) {
    operations.push({ type: 'add', currentIndex: j });
    j += 1;
  }

  const previousLetters: PreviousLetter[] = previousChars.map((char) => ({
    char,
    status: 'kept',
  }));
  const currentLetters: CurrentLetter[] = currentChars.map((char) => ({
    char,
    status: 'kept',
  }));

  let operationIndex = 0;
  while (operationIndex < operations.length) {
    const operation = operations[operationIndex];
    if (operation.type === 'keep') {
      operationIndex += 1;
      continue;
    }

    const previousIndices: number[] = [];
    const currentIndices: number[] = [];

    while (
      operationIndex < operations.length &&
      operations[operationIndex].type !== 'keep'
    ) {
      const change = operations[operationIndex];
      if (change.type === 'remove') {
        previousIndices.push(change.previousIndex);
        previousLetters[change.previousIndex].status = 'removed';
      } else if (change.type === 'add') {
        currentIndices.push(change.currentIndex);
      }
      operationIndex += 1;
    }

    const replacementCount = Math.min(
      previousIndices.length,
      currentIndices.length,
    );
    currentIndices.forEach((currentIndex, index) => {
      currentLetters[currentIndex].status =
        index < replacementCount ? 'replaced' : 'added';
    });
  }

  return { previous: previousLetters, current: currentLetters };
}
