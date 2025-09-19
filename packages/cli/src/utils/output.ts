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

    const config = {
      border: {
        topBody: '─',
        topJoin: '┬',
        topLeft: '┌',
        topRight: '┐',
        bottomBody: '─',
        bottomJoin: '┴',
        bottomLeft: '└',
        bottomRight: '┘',
        bodyLeft: '│',
        bodyRight: '│',
        bodyJoin: '│',
        joinBody: '─',
        joinLeft: '├',
        joinRight: '┤',
        joinJoin: '┼'
      },
      columns: headers ? this.getColumnConfig(headers.length) : undefined
    };

    console.log(table(tableData, config));
  }

  private getColumnConfig(columnCount: number) {
    // Configuration for main source table (5 columns)
    if (columnCount === 5) {
      return {
        0: { alignment: 'left', width: 14 },
        1: { alignment: 'center', width: 10 },
        2: { alignment: 'center', width: 14 },
        3: { alignment: 'center', width: 12 },
        4: { alignment: 'left', width: 20 }
      };
    }

    // Configuration for plan tables (4 columns)
    if (columnCount === 4) {
      return {
        0: { alignment: 'left', width: 16 },
        1: { alignment: 'center', width: 12 },
        2: { alignment: 'center', width: 12 },
        3: { alignment: 'center', width: 8 }
      };
    }

    // Configuration for detailed column info (3 columns)
    if (columnCount === 3) {
      return {
        0: { alignment: 'left', width: 20 },
        1: { alignment: 'left', width: 15 },
        2: { alignment: 'center', width: 10 }
      };
    }

    // Default configuration
    return undefined;
  }

  json(data: any): void {
    console.log(JSON.stringify(data, null, 2));
  }

  lineBreak(): void {
    console.log();
  }
}

export const output = new Output();