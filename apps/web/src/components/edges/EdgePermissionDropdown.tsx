import React, { useRef, useEffect } from 'react';
import styled from 'styled-components';

interface EdgePermissionDropdownProps {
  edgeId: string;
  currentPermission: boolean;
  onPermissionChange: (edgeId: string, requiresPermission: boolean) => void;
  position: { x: number; y: number };
  onClose: () => void;
}

const DropdownContainer = styled.div<{ $x: number; $y: number }>`
  position: fixed;
  left: ${(props) => props.$x}px;
  top: ${(props) => props.$y}px;
  transform: translate(-50%, -50%);
  z-index: 1000;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.spacing.xs};
  min-width: 180px;
`;

const DropdownOption = styled.button<{ $selected: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: none;
  background-color: ${({ $selected, theme }) =>
    $selected ? theme.colors.surfaceHover : 'transparent'};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-family: ${({ theme }) => theme.fonts.body};
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radii.sm};
  transition: background-color ${({ theme }) => theme.transitions.fast};
  text-align: left;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const PermissionIcon = styled.div<{ $color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${(props) => props.$color};
  flex-shrink: 0;
`;

const OptionText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const OptionTitle = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

const OptionDescription = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

function useClickOutside(ref: React.RefObject<HTMLDivElement>, onClose: () => void) {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Type guard: MouseEvent.target is EventTarget, but we know it's a Node in the DOM
      if (!(event.target instanceof Node)) return;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      if (ref.current && !ref.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [ref, onClose]);
}

export function EdgePermissionDropdown({
  edgeId,
  currentPermission,
  onPermissionChange,
  position,
  onClose,
}: EdgePermissionDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, onClose);

  const handleOptionClick = (requiresPermission: boolean) => {
    onPermissionChange(edgeId, requiresPermission);
    onClose();
  };

  return (
    <DropdownContainer ref={dropdownRef} $x={position.x} $y={position.y}>
      <DropdownOption $selected={!currentPermission} onClick={() => handleOptionClick(false)}>
        <PermissionIcon $color="#10b981" />
        <OptionText>
          <OptionTitle>Free to Use</OptionTitle>
          <OptionDescription>No permission required</OptionDescription>
        </OptionText>
      </DropdownOption>

      <DropdownOption $selected={currentPermission} onClick={() => handleOptionClick(true)}>
        <PermissionIcon $color="#f59e0b" />
        <OptionText>
          <OptionTitle>Requires Permission</OptionTitle>
          <OptionDescription>Ask before using</OptionDescription>
        </OptionText>
      </DropdownOption>
    </DropdownContainer>
  );
}
