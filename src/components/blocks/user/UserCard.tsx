import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  ButtonVariations,
  Link,
  Tag,
  TagAppearance,
  TagSizes,
  Tags,
  Text,
} from '@a-little-world/little-world-design-system';
import { capitalize } from 'lodash';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { BuildingOffice2Icon } from '@heroicons/react/20/solid';
import { formatCompanyLabel } from '../../../api/companies';
import type { CompanyRef, MatchingPanelUser } from '../../../api/index';
import { MANAGEMENT_PERMISSION_IS_MAIN_SUPPORT_ACCOUNT } from '../../../constants/managementPermissions';
import {
  formatDate,
  formatDateTime,
  formatTimeDistance,
} from '../../../helpers/date';
import { hasManagementPermission } from '../../../helpers/managementPermissions';
import { usePanelCapabilities } from '../../../helpers/panelCapabilities';
import { displayUserName } from '../../../helpers/userName';
import { MATCHING_ROUTE } from '../../../router/routes';
import { useGlobalState } from '../../../store';
import DataField from '../../atoms/DataField';
import MatchesIcons from '../../atoms/MatchesIcons';
import PersonalValue from '../../atoms/PersonalValue';
import UserImage from '../../atoms/UserImage';
import UserAvailability from './UserAvailability';
import {
  AboutField,
  ActionContainer,
  BucketTag,
  ContentSection,
  DetailsColumn,
  FullContentGrid,
  FullName,
  HeaderContainer,
  ImageContainer,
  InfoGrid,
  InfoGridRow,
  InfoRow,
  InfoRowWrap,
  MatchesContainer,
  MetaFieldGroup,
  ProfileHeaderRow,
  ProfileIdentity,
  SectionLabel,
  SidebarColumn,
  SidebarSection,
  StatusContainer,
  StyledCard,
  UnresponsiveWarning,
  UserInfoContainer,
  UserNameContainer,
  ViewProfileLink,
} from './UserCard.styles';
import UserLanguages from './UserLanguages';
import type { UserJourney, UserMatches } from './UserProfileSummary';
import {
  MatchEligibility,
  UserJourneyStatus,
  UserMatchesSummary,
} from './UserProfileSummary';

interface UserProfile {
  first_name: string;
  second_name: string;
  country_of_residence?: string | null;
  phone_mobile: string | null;
  target_group: string;
  target_groups?: string[];
  partner_gender: string;
  job_search: boolean;
  job_skill_description: string;
  interests: string[];
  description: string;
  lang_skill: any; // Replace 'any' with proper type
  availability?: Record<string, string[]>;
  user_type: 'volunteer' | 'refugee';
}

interface UserState {
  company?: CompanyRef | null;
  company_cohort?: CompanyRef | null;
  signup_campaign?: string | null;
  searching_state: 'idle' | 'searching';
  searching_state_last_updated?: string | null;
  email_authenticated: boolean;
  user_form_state: 'filled' | 'unfilled';
  had_prematching_call: boolean;
  is_onboarded: boolean;
  self_onboarding_step_id?: string | null;
  unresponsive: boolean;
  /** Effective value: the per-user override, else the company default. */
  has_match_priority?: boolean;
  force_match_eligible?: boolean;
  /** `null` means the company default applies. */
  match_priority_override?: boolean | null;
  force_match_eligible_override?: boolean | null;
  /** What the user gets with the override cleared (backend-computed). */
  match_priority_default?: boolean;
  force_match_eligible_default?: boolean;
}

interface User {
  id: string;
  uuid?: string;
  hash?: string;
  email: string | null;
  date_joined: string;
  last_seen?: string | null;
  /** Guest account for an external session. No name is stored. */
  is_temporary?: boolean;
  profile: UserProfile;
  state: UserState;
  matches: UserMatches;
  bucket?: string;
  bucket_label?: string;
  random_call_lobby_count?: number;
  journey?: UserJourney;
}

interface UserCardProps {
  user: User;
  appointment?: { start_time: string; end_time: string };
  deselectUser?: (userId: string) => void;
  partial?: boolean;
  horizontal?: boolean;
  tiny?: boolean;
}

const UserDetailsFull: React.FC<{
  canViewProfile: boolean;
  user: User;
  isVolunteer: boolean;
}> = ({ canViewProfile, user, isVolunteer }) => (
  <FullContentGrid>
    <DetailsColumn>
      <InfoGrid>
        {user.state.is_onboarded && (
          <InfoGridRow>
            <Text tag="span" bold>
              Matching State:
            </Text>
            <Tag
              appearance={
                TagAppearance[
                  user.state.searching_state === 'searching'
                    ? 'success'
                    : 'error'
                ]
              }
              size={TagSizes.small}
            >
              {user.state.searching_state}
            </Tag>
          </InfoGridRow>
        )}
        <DataField
          title="Searching state updated"
          value={formatDateTime(user.state.searching_state_last_updated, 'en')}
        />
        <DataField title="Id" value={user.id} />
        <DataField title="Email" value={<PersonalValue value={user.email} />} />
        <DataField
          title="Company"
          value={
            formatCompanyLabel(user.state.company, user.state.company_cohort) ||
            'None'
          }
        />
        <DataField
          title="Signup Campaign"
          value={user.state.signup_campaign || 'None'}
        />
        <DataField
          title="Residence"
          value={user.profile.country_of_residence || '-'}
        />
        <DataField
          title="Phone Number"
          value={
            user.profile.phone_mobile === null
              ? 'Hidden'
              : `${user.profile.phone_mobile} (Notify via ${user.profile.phone_mobile})`
          }
        />
        <DataField
          title={isVolunteer ? 'Target Group' : 'Group'}
          value={
            isVolunteer
              ? (user.profile.target_group ?? 'No target group')
              : (user.profile.target_groups?.join(', ') ?? 'No groups')
          }
        />
        <DataField
          title="Gender Preference"
          value={user.profile.partner_gender}
        />
        <DataField
          title="Job Search"
          value={user.profile.job_search ? 'Yes' : 'No'}
        />
        <DataField
          title="Lobbys für Zufallsgespräche"
          value={user.random_call_lobby_count ?? 0}
        />
      </InfoGrid>

      <ContentSection>
        <SectionLabel>About</SectionLabel>
        <AboutField tag="div">{user.profile.description}</AboutField>
      </ContentSection>

      <ContentSection>
        <SectionLabel>Availability</SectionLabel>
        <UserAvailability availability={user.profile.availability} />
      </ContentSection>

      <ContentSection>
        <SectionLabel>Interests</SectionLabel>
        <Tags content={user.profile.interests} />
      </ContentSection>

      <ContentSection>
        <SectionLabel>Languages</SectionLabel>
        <UserLanguages langSkill={user.profile.lang_skill} />
      </ContentSection>

      {user.profile.job_skill_description && (
        <ContentSection>
          <SectionLabel>Job skills</SectionLabel>
          <AboutField tag="div">
            {user.profile.job_skill_description}
          </AboutField>
        </ContentSection>
      )}
    </DetailsColumn>

    <SidebarColumn>
      {canViewProfile && (
        <ViewProfileLink>
          <Link
            href={`https://little-world.com/app/profile/${user.uuid ?? user.hash}`}
            target="_blank"
            buttonAppearance={ButtonAppearance.Secondary}
            buttonSize={ButtonSizes.Stretch}
          >
            View App Profile
          </Link>
        </ViewProfileLink>
      )}
      <SidebarSection>
        <SectionLabel>Match eligibility</SectionLabel>
        <MatchEligibility userId={user.id} />
      </SidebarSection>

      {user.is_temporary ? (
        <StatusContainer>
          <SectionLabel>Current status</SectionLabel>
          <Text>Guest accounts are not part of User Journey v5.</Text>
        </StatusContainer>
      ) : (
        <UserJourneyStatus journey={user.journey} />
      )}

      <UserMatchesSummary matches={user.matches} />
    </SidebarColumn>
  </FullContentGrid>
);

export const UserCard: React.FC<UserCardProps> = ({
  user,
  deselectUser,
  partial = true,
  tiny = false,
  horizontal = false,
}) => {
  const navigate = useNavigate();
  const { addUserToMatching, panelUser } = useGlobalState();
  const can = usePanelCapabilities();

  // The app profile shows everything about the user, so it also needs personal details.
  const canViewProfile =
    hasManagementPermission(
      panelUser as MatchingPanelUser | undefined,
      MANAGEMENT_PERMISSION_IS_MAIN_SUPPORT_ACCOUNT,
    ) && can('personal_details');

  const canViewUsers = can('users');
  const canMatch = can('scores');

  if (!user) return <div>Undefined User</div>;

  const isVolunteer = user.profile.user_type === 'volunteer';
  const isFull = !partial;

  const onAddToMatching = () => {
    addUserToMatching(user);
    navigate(MATCHING_ROUTE);
  };

  const handleDeselectUser = (e: React.MouseEvent<HTMLButtonElement>) => {
    deselectUser?.(user.uuid ?? user.hash ?? '');
    e.stopPropagation();
  };

  if (isFull) {
    return (
      <StyledCard $full>
        {user.state.unresponsive && (
          <UnresponsiveWarning>Marked as unresponsive</UnresponsiveWarning>
        )}

        <HeaderContainer>
          <Tag bold color={isVolunteer ? '#9631c5' : '#ec2525'}>
            {capitalize(user.profile.user_type)}
          </Tag>
          {user.bucket && (
            <Tag bold color="#000000">
              {user.bucket_label ?? user.bucket}
            </Tag>
          )}
        </HeaderContainer>

        <ProfileHeaderRow>
          <UserImage
            hasPriority={user.state.has_match_priority}
            tooltipText={
              user.state.has_match_priority ? 'Match priority' : undefined
            }
            alt="user profile pic"
            user={user.profile}
            dimensions={{ height: 120, width: 120 }}
          />
          <ProfileIdentity>
            <FullName>{displayUserName(user)}</FullName>
            <DataField
              title="Joined"
              value={formatDate(new Date(user.date_joined), 'dd.MM.yy', 'en')}
            />
            <DataField
              title="Last online"
              value={
                user.last_seen
                  ? formatTimeDistance(
                      new Date(user.last_seen),
                      new Date(),
                      'en',
                    )
                  : 'Never'
              }
            />
          </ProfileIdentity>
        </ProfileHeaderRow>

        <UserDetailsFull
          canViewProfile={canViewProfile}
          user={user}
          isVolunteer={isVolunteer}
        />
      </StyledCard>
    );
  }

  return (
    <StyledCard $horizontal={horizontal}>
      {user.state.unresponsive && (
        <UnresponsiveWarning>Marked as unresponsive</UnresponsiveWarning>
      )}

      {!tiny && (
        <HeaderContainer>
          <Tag bold color={isVolunteer ? '#9631c5' : '#ec2525'}>
            {capitalize(user.profile.user_type)}
          </Tag>
          {user.bucket && (
            <BucketTag bold color="#000000" $horizontal={horizontal}>
              {user.bucket_label ?? user.bucket}
            </BucketTag>
          )}
          {partial && (
            <Button
              variation={ButtonVariations.Icon}
              onClick={handleDeselectUser}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          )}
        </HeaderContainer>
      )}

      <ImageContainer>
        <UserImage
          hasPriority={user.state.has_match_priority}
          tooltipText={
            user.state.has_match_priority ? 'Match priority' : undefined
          }
          alt="user profile pic"
          user={user.profile}
          dimensions={{
            height: partial ? (tiny ? 50 : 120) : 180,
            width: partial ? (tiny ? 50 : 120) : 180,
          }}
        />
      </ImageContainer>

      <UserInfoContainer $partial={partial}>
        <UserNameContainer $tiny={tiny}>
          {displayUserName(user)}
        </UserNameContainer>
        <InfoRowWrap>
          <MetaFieldGroup>
            <BuildingOffice2Icon width={12} height={12} />
            <Text bold>{user.state.company?.name}</Text>
          </MetaFieldGroup>
          <MetaFieldGroup>
            <Text tag="h4" bold>
              Joined:
            </Text>
            <Text>
              {formatDate(new Date(user.date_joined), 'dd.MM.yy', 'en')}
            </Text>
          </MetaFieldGroup>
          <MetaFieldGroup>
            <Text tag="h4" bold>
              Last online:
            </Text>
            <Text>
              {user.last_seen
                ? formatTimeDistance(new Date(user.last_seen), new Date(), 'en')
                : 'Never'}
            </Text>
          </MetaFieldGroup>
        </InfoRowWrap>
        <InfoRow>
          <Text className="whitespace-nowrap" tag="h4" bold>
            Match eligibility:
          </Text>
          <MatchEligibility userId={user.id} />
        </InfoRow>
        <MatchesContainer $partial={partial}>
          <MatchesIcons
            label="Confirmed"
            matches={user?.matches.confirmed?.results}
          />
          <MatchesIcons
            label="Unconfirmed"
            matches={user?.matches.unconfirmed?.results}
          />
          <MatchesIcons
            label="Proposed"
            matches={user?.matches.proposed?.results}
          />
          <MatchesIcons
            label="Inactive"
            matches={user?.matches.inactive?.results ?? []}
          />
        </MatchesContainer>
      </UserInfoContainer>

      <ActionContainer $horizontal={horizontal}>
        {canViewUsers && (
          <>
            <Link to={`/user/${user.id}`}>View profile</Link>
            <Link to={`/user/${user.id}?tab=chat`} state={{ openTab: 'chat' }}>
              Open chat
            </Link>
          </>
        )}
        {!horizontal && canMatch && (
          <Button variation={ButtonVariations.Inline} onClick={onAddToMatching}>
            Match
          </Button>
        )}
      </ActionContainer>
    </StyledCard>
  );
};

export default UserCard;
