export interface GracefulShutdownOptions {
  delay?: number;
}

export interface ShutdownEvent {
  signal: string;
  err: Error | undefined;
}

export function gracefulShutdown(
  callback: (event: ShutdownEvent) => void | Promise<void>,
  options: GracefulShutdownOptions = {}
): () => void {
  const { delay = 5000 } = options;
  let shuttingDown = false;

  const handler = async (signal: string, err: Error | undefined) => {
    if (shuttingDown) return;
    shuttingDown = true;

    const timeout = setTimeout(() => {
      process.exit(1);
    }, delay);

    try {
      await callback({ signal, err });
      clearTimeout(timeout);
      process.exit(0);
    } catch (error) {
      console.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  };

  const sigint = () => handler('SIGINT', undefined);
  const sigterm = () => handler('SIGTERM', undefined);
  const sighup = () => handler('SIGHUP', undefined);
  const onError = (err: Error) => handler('uncaughtException', err);

  process.on('SIGINT', sigint);
  process.on('SIGTERM', sigterm);
  process.on('SIGHUP', sighup);
  process.on('uncaughtException', onError);

  return () => {
    process.off('SIGINT', sigint);
    process.off('SIGTERM', sigterm);
    process.off('SIGHUP', sighup);
    process.off('uncaughtException', onError);
  };
}
