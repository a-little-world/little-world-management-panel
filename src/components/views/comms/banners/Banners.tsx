import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  ButtonVariations,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardSizes,
  CopyIcon,
  Loading,
  LoadingSizes,
  PencilIcon,
  StatusMessage,
  StatusTypes,
  Tag,
  TagAppearance,
  Text,
  TextTypes,
  Toast,
  TrashIcon,
} from '@a-little-world/little-world-design-system';
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'styled-components';
import useSWR, { mutate } from 'swr';

import {
  ADMIN_BANNERS_ENDPOINT,
  Banner,
  BannerScheduleState,
  deleteBanner,
  duplicateBanner,
  fetchAdminBanners,
} from '../../../../api/banners';
import { BLUE_40, GRAY_40 } from '../../../../constants';
import { formatBerlinDate } from '../../../../helpers/berlinDates';
import { BANNERS_ROUTE } from '../../../../router/routes';
import Modal from '../../../atoms/Modal';
import {
  ListPanel,
  ListScroll,
  PageContainer,
  PageHeader,
} from '../../../atoms/PageLayout';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../atoms/Table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../atoms/Tabs';
import { usePageHeader } from '../../../blocks/LayoutHeaderContext';

const buildBannerEditRoute = (id: number | 'new') => `${BANNERS_ROUTE}${id}/`;
type BannerTab = 'active-or-upcoming' | 'inactive';

const LIVE_STATES: BannerScheduleState[] = ['showing', 'scheduled'];

const STATE_TAG: Record<
  BannerScheduleState,
  { label: string; appearance: TagAppearance; color?: string }
> = {
  showing: { label: 'Showing', appearance: TagAppearance.success },
  scheduled: {
    label: 'Scheduled',
    appearance: TagAppearance.outline,
    color: BLUE_40,
  },
  ended: { label: 'Ended', appearance: TagAppearance.outline, color: GRAY_40 },
  off: { label: 'Off', appearance: TagAppearance.error },
};

/** The current or next dates, else the last ones, as "1 Dec 2026 – 3 Dec 2026 (+2 more)". */
const describeDates = (banner: Banner, nowIso: string) => {
  const ranges = banner.schedules;
  if (ranges.length === 0) return 'Always';
  const range =
    ranges.find(r => !r.ends_at || r.ends_at > nowIso) ??
    ranges[ranges.length - 1];
  const text = `${formatBerlinDate(range.starts_at)} – ${
    range.ends_at ? formatBerlinDate(range.ends_at) : 'no end'
  }`;
  return ranges.length > 1 ? `${text} (+${ranges.length - 1} more)` : text;
};

function Banners() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [tab, setTab] = useState<BannerTab>('active-or-upcoming');
  const [bannerToDelete, setBannerToDelete] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    headline: string;
    title: string;
  } | null>(null);

  const { data, error, isLoading } = useSWR<Banner[]>(
    ADMIN_BANNERS_ENDPOINT,
    fetchAdminBanners,
    { revalidateOnFocus: true, revalidateOnMount: true },
  );

  const nowIso = new Date().toISOString();
  const { activeOrUpcomingBanners, inactiveBanners } = useMemo(() => {
    const banners = data ?? [];
    return {
      activeOrUpcomingBanners: banners.filter(banner =>
        LIVE_STATES.includes(banner.schedule_state),
      ),
      inactiveBanners: banners.filter(
        banner => !LIVE_STATES.includes(banner.schedule_state),
      ),
    };
  }, [data]);

  const currentList =
    tab === 'active-or-upcoming' ? activeOrUpcomingBanners : inactiveBanners;

  const handleDuplicate = async (banner: Banner) => {
    setDuplicatingId(banner.id);
    try {
      const created = await duplicateBanner(banner.id);
      await mutate(ADMIN_BANNERS_ENDPOINT);
      navigate(buildBannerEditRoute(created.id), {
        state: {
          duplicatedFrom: banner.name,
          imageNotCopied: created.image_not_copied === true,
        },
      });
    } catch (e: any) {
      setToast({
        id: Date.now(),
        headline: 'Error',
        title: e?.message || 'Failed to duplicate banner.',
      });
      setDuplicatingId(null);
    }
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setBannerToDelete(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!bannerToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteBanner(bannerToDelete.id);
      await mutate(ADMIN_BANNERS_ENDPOINT);
      setToast({
        id: Date.now(),
        headline: 'Success',
        title: `Banner “${bannerToDelete.name}” deleted.`,
      });
      setBannerToDelete(null);
    } catch (e: any) {
      setDeleteError(e?.message || 'Failed to delete banner.');
    } finally {
      setDeleting(false);
    }
  };

  usePageHeader({
    actions: (
      <Button
        appearance={ButtonAppearance.Primary}
        size={ButtonSizes.Small}
        onClick={() => navigate(buildBannerEditRoute('new'))}
      >
        Create banner
      </Button>
    ),
  });

  return (
    <PageContainer>
      <PageHeader>
        <StatusMessage type={StatusTypes.Warning} visible withBorder>
          Active means the banner is live on the site. If an activation or
          expiration date is set, the active status updates automatically at
          those times.
        </StatusMessage>
      </PageHeader>

      {error && (
        <StatusMessage type={StatusTypes.Error} visible>
          Failed to load banners.
        </StatusMessage>
      )}

      <Tabs value={tab} onValueChange={value => setTab(value as BannerTab)}>
        <TabsList>
          <TabsTrigger value="active-or-upcoming">
            Active or Scheduled
          </TabsTrigger>
          <TabsTrigger value="inactive">Inactive or Expired</TabsTrigger>
        </TabsList>
        <TabsContent value={tab}>
          <ListPanel>
            <ListScroll>
              {isLoading ? (
                <div style={{ padding: '1rem 1.25rem' }}>
                  <Loading size={LoadingSizes.Medium} />
                </div>
              ) : currentList.length === 0 ? (
                <div style={{ padding: '1rem 1.25rem' }}>
                  <Text type={TextTypes.Body4}>No banners in this tab.</Text>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead className="w-64 text-center">Dates</TableHead>
                      <TableHead className="w-32 text-center">Filter</TableHead>
                      <TableHead className="w-28 text-center">Status</TableHead>
                      <TableHead className="w-24 text-center">Type</TableHead>
                      <TableHead className="w-28 text-center">
                        Priority
                      </TableHead>
                      <TableHead className="w-[5.5rem] text-center">
                        Edit
                      </TableHead>
                      <TableHead className="w-24 text-center">
                        Duplicate
                      </TableHead>
                      <TableHead className="w-16 text-center">Delete</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentList.map(banner => (
                      <TableRow key={banner.id}>
                        <TableCell>{banner.name}</TableCell>
                        <TableCell>{banner.title || '—'}</TableCell>
                        <TableCell className="text-center">
                          {describeDates(banner, nowIso)}
                        </TableCell>
                        <TableCell className="text-center">
                          {banner.custom_filter || 'none'}
                        </TableCell>
                        <TableCell className="text-center">
                          <Tag
                            appearance={
                              STATE_TAG[banner.schedule_state].appearance
                            }
                            color={STATE_TAG[banner.schedule_state].color}
                          >
                            {STATE_TAG[banner.schedule_state].label}
                          </Tag>
                        </TableCell>
                        <TableCell className="text-center">
                          {banner.type}
                        </TableCell>
                        <TableCell className="text-center">
                          {banner.filter_priority}
                        </TableCell>
                        <TableCell className="text-center justify-center">
                          <Button
                            type="button"
                            variation={ButtonVariations.Circle}
                            appearance={ButtonAppearance.Secondary}
                            size={ButtonSizes.Medium}
                            color={theme.color.text.accent}
                            title={`Edit ${banner.name}`}
                            onClick={() =>
                              navigate(buildBannerEditRoute(banner.id))
                            }
                          >
                            <PencilIcon
                              label={`Edit ${banner.name}`}
                              width={16}
                              height={16}
                            />
                          </Button>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            type="button"
                            variation={ButtonVariations.Circle}
                            appearance={ButtonAppearance.Secondary}
                            size={ButtonSizes.Medium}
                            color={theme.color.text.highlight}
                            title={`Duplicate ${banner.name}`}
                            disabled={duplicatingId !== null || deleting}
                            loading={duplicatingId === banner.id}
                            onClick={() => handleDuplicate(banner)}
                          >
                            <CopyIcon
                              label={`Duplicate ${banner.name}`}
                              width={16}
                              height={16}
                            />
                          </Button>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            type="button"
                            variation={ButtonVariations.Icon}
                            size={ButtonSizes.Small}
                            disabled={deleting || duplicatingId !== null}
                            title={`Delete ${banner.name}`}
                            onClick={() => {
                              setDeleteError(null);
                              setBannerToDelete(banner);
                            }}
                          >
                            <TrashIcon
                              label={`Delete ${banner.name}`}
                              width={16}
                              height={16}
                              color={theme.color.status.error}
                            />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </ListScroll>
          </ListPanel>
        </TabsContent>
      </Tabs>

      <Modal
        label="Delete banner permanently?"
        open={Boolean(bannerToDelete)}
        onClose={closeDeleteModal}
      >
        <Card width={CardSizes.Medium}>
          <CardHeader>Delete banner permanently?</CardHeader>
          <CardContent>
            <Text>
              This will permanently delete
              {bannerToDelete ? ` “${bannerToDelete.name}”` : ' this banner'}.
              This cannot be undone.
            </Text>
            <StatusMessage
              type={StatusTypes.Error}
              visible={Boolean(deleteError)}
            >
              {deleteError}
            </StatusMessage>
          </CardContent>
          <CardFooter align="space-between">
            <Button
              appearance={ButtonAppearance.Secondary}
              size={ButtonSizes.Small}
              onClick={closeDeleteModal}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              size={ButtonSizes.Small}
              backgroundColor={theme.color.status.error}
              onClick={handleConfirmDelete}
              disabled={deleting}
              loading={deleting}
            >
              Delete permanently
            </Button>
          </CardFooter>
        </Card>
      </Modal>

      {toast && (
        <Toast
          key={toast.id}
          headline={toast.headline}
          title={toast.title}
          onClose={() => setToast(null)}
        />
      )}
    </PageContainer>
  );
}

export default Banners;
