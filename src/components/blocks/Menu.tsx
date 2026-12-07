import {
  LogoutIcon,
  MenuContentLayout,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuContentItem,
  NavigationMenuItem,
  NavigationMenuTrigger,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import styled, { css } from 'styled-components';
import useSWR from 'swr';

import {
  fetchOpenAssignedTaskCount,
  openAssignedTaskCountEndpoint,
} from '../../api/supportTasks';
import { usePanelCapability } from '../../helpers/panelCapabilities';
import { useLogout } from '../../hooks/useLogout';
import useSelectUser from '../../hooks/useSelectUser';
import { useVisiblePanelNavigation } from '../../router/panelNavigation';
import { SUPPORT_TASKS_ROUTE, USERS_ROUTE } from '../../router/routes';
import { useCurrentUserId } from '../../store';
import Badge from '../atoms/Badge';
import SearchBar from './SearchBar';

// The design system's popup is exactly as wide as the menu bar. Without the search the bar is only
// the trigger, which cuts the entries off. Radix wraps the bar in a relative div, and the popup is
// the absolute div after it, so only that div gets the minimum width, pinned to the trigger's
// right edge so it opens leftwards.
const MENU_MIN_WIDTH = '240px';

const MenuContainer = styled.div<{ $showSearch: boolean }>`
  ${({ $showSearch }) =>
    !$showSearch &&
    css`
      & > nav > div:last-child {
        min-width: ${MENU_MIN_WIDTH};
        left: auto;
        right: 0;
      }
    `}
`;

const NavItemLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

const LogoutRow = styled.li<{ $divided: boolean }>`
  ${({ $divided, theme }) =>
    $divided &&
    css`
      margin-top: ${theme.spacing.xxsmall};
      padding-top: ${theme.spacing.xxsmall};
      border-top: 1px solid ${theme.color.border.subtle};
    `}
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxsmall};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.xsmall};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.xxxsmall};
  background: transparent;
  color: ${({ theme }) => theme.color.text.primary};
  text-align: left;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.color.surface.secondary};
  }

  &:focus-visible {
    box-shadow: 0 0 0 2px ${({ theme }) => theme.color.surface.secondary};
  }

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;

const Menu = ({ showSearch = false }: { showSearch?: boolean }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { selectExactUser } = useSelectUser();
  const navigation = useVisiblePanelNavigation();
  const canSeeSupportTasks = usePanelCapability('support_tasks');
  const canSearchUsers = usePanelCapability('users');

  const { logout, loggingOut } = useLogout();
  const currentUserId = useCurrentUserId();
  const { data: myOpenTasks } = useSWR(
    currentUserId && canSeeSupportTasks
      ? openAssignedTaskCountEndpoint()
      : null,
    fetchOpenAssignedTaskCount,
  );

  const onUserSearch = ({ search }: { search: string }) => {
    const params =
      location.pathname === USERS_ROUTE
        ? new URLSearchParams(searchParams)
        : new URLSearchParams({
            order_by: '-date_joined',
            page_size: '50',
          });

    params.delete('page');

    if (!search) {
      params.delete('search');
    } else {
      params.set('search', search);
    }

    if (search) {
      void selectExactUser(search);
    }

    navigate({ pathname: USERS_ROUTE, search: params.toString() });
  };

  return (
    <MenuContainer $showSearch={showSearch}>
      <NavigationMenu withShadow>
        {showSearch && canSearchUsers && (
          <SearchBar
            name="search"
            hideSubmitBtn
            isSubmitting={false}
            onSubmit={onUserSearch}
            error={null}
            placeholder="Search by name or email"
            defaultValue={
              location.pathname === USERS_ROUTE
                ? (searchParams.get('search') ?? undefined)
                : undefined
            }
          />
        )}
        <NavigationMenuItem>
          <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
          <NavigationMenuContent layout={MenuContentLayout.callout}>
            {navigation.map(entry => (
              <NavigationMenuContentItem
                key={entry.path}
                to={entry.path}
                active={entry.isActive(location.pathname)}
              >
                {entry.path === SUPPORT_TASKS_ROUTE && myOpenTasks?.count ? (
                  <NavItemLabel>
                    {entry.name}
                    <Badge>{myOpenTasks.count}</Badge>
                  </NavItemLabel>
                ) : (
                  entry.name
                )}
              </NavigationMenuContentItem>
            ))}
            <LogoutRow $divided={navigation.length > 0}>
              <LogoutButton
                type="button"
                disabled={loggingOut}
                onClick={() => {
                  void logout();
                }}
              >
                <LogoutIcon width={16} height={16} />
                <Text type={TextTypes.Body6} tag="span">
                  Log out
                </Text>
              </LogoutButton>
            </LogoutRow>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </MenuContainer>
  );
};

export default Menu;
