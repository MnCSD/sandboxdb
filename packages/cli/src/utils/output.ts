import chalk from 'chalk';
import ora, { Ora } from 'ora';
import { table } from 'table';

export class Output {
  private spinner: Ora | null = null;

  success(message: string): void {
    console.log(chalk.green('✓'), message);
  }

  error(message: string): void {
    console.error(chalk.red('✗'), message);
  }

  warn(message: string): void {
    console.warn(chalk.yellow('⚠'), message);
  }

  info(message: string): void {
    console.log(chalk.blue('ℹ'), message);
  }

  log(message: string): void {
    console.log(message);
  }

  startSpinner(message: string): void {
    this.spinner = ora(message).start();
  }

  updateSpinner(message: string): void {
    if (this.spinner) {
      this.spinner.text = message;
    }
  }

  stopSpinner(success: boolean = true, message?: string): void {
    if (this.spinner) {
      if (success) {
        this.spinner.succeed(message);
      } else {
        this.spinner.fail(message);
      }
      this.spinner = null;
    }
  }

  table(data: any[][], headers?: string[]): void {
    const tableData = headers ? [headers, ...data] : data;
    console.log(table(tableData));
  }

  json(data: any): void {
    console.log(JSON.stringify(data, null, 2));
  }

  lineBreak(): void {
    console.log();
  }
}

export const output = new Output();