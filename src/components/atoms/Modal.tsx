import React, { ComponentProps } from 'react';

import { Modal as DSModal } from '@a-little-world/little-world-design-system';

type ModalProps = ComponentProps<typeof DSModal>;

// The design-system Modal with readable names for screen readers. Use this
// instead of importing Modal from the design system directly, and pass `label`
// (usually the card's visible title) so screen readers announce what opened;
// "Dialog" is only the fallback.
function Modal({ label, ...props }: ModalProps) {
  return (
    <DSModal
      closeLabel="Close"
      label={label?.trim() ? label : 'Dialog'}
      {...props}
    />
  );
}

export default Modal;
