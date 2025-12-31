import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';

import {
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  ModalTitle,
} from '../../design-system';

import { McpTreeView } from './McpTreeView';

interface McpToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

const StyledModalBody = styled(ModalBody)`
  padding: 0;
`;

const ContentWrapper = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const CloseIcon = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  line-height: 1;
`;

export function McpToolsModal({ isOpen, onClose, onDragStart }: McpToolsModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handle click outside to close
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === overlayRef.current) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay
      ref={overlayRef}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <ModalContent width="md">
        <ModalHeader>
          <ModalTitle id="modal-title">Browse All Tools</ModalTitle>
          <ModalCloseButton onClick={onClose} aria-label="Close modal">
            <CloseIcon>&times;</CloseIcon>
          </ModalCloseButton>
        </ModalHeader>
        <StyledModalBody>
          <ContentWrapper>
            <McpTreeView onDragStart={onDragStart} />
          </ContentWrapper>
        </StyledModalBody>
      </ModalContent>
    </ModalOverlay>
  );
}
