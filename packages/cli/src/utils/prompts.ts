import { prompt } from 'enquirer';

export async function confirmAction(message: string): Promise<boolean> {
  const response = await prompt<{ confirm: boolean }>({
    type: 'confirm',
    name: 'confirm',
    message,
  });
  return response.confirm;
}

export async function selectOption<T extends string>(
  message: string,
  choices: T[],
  initial?: T
): Promise<T> {
  const response = await prompt<{ selection: T }>({
    type: 'select',
    name: 'selection',
    message,
    choices,
    initial,
  });
  return response.selection;
}

export async function multiSelect<T extends string>(
  message: string,
  choices: T[]
): Promise<T[]> {
  const response = await prompt<{ selections: T[] }>({
    type: 'multiselect',
    name: 'selections',
    message,
    choices,
  });
  return response.selections;
}

export async function inputText(
  message: string,
  initial?: string,
  validate?: (value: string) => boolean | string
): Promise<string> {
  const response = await prompt<{ input: string }>({
    type: 'input',
    name: 'input',
    message,
    initial,
    validate,
  });
  return response.input;
}

export async function inputPassword(message: string): Promise<string> {
  const response = await prompt<{ password: string }>({
    type: 'password',
    name: 'password',
    message,
  });
  return response.password;
}

export async function inputNumber(
  message: string,
  initial?: number,
  min?: number,
  max?: number
): Promise<number> {
  const response = await prompt<{ number: number }>({
    type: 'numeral',
    name: 'number',
    message,
    initial,
    min,
    max,
  });
  return response.number;
}