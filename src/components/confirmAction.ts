const confirmAction = (
  title: string,
  message: string,
  action: () => void,
  cancel?: () => void,
): void => {
  if (game.opts.noConfirm) {
    action();
    return;
  }
  game.ui.confirm(title, message, action, cancel);
};

export { confirmAction };
