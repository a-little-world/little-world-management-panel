import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  Loading,
  LoadingSizes,
  StatusMessage,
  StatusTypes,
  Tag,
  TagAppearance,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React, { useState } from 'react';
import useSWR, { mutate } from 'swr';

import {
  ADMIN_FORUM_ROOMS_ENDPOINT,
  ForumRoom,
  ForumRoomPayload,
  createForumRoom,
  fetchForumRooms,
  updateForumRoom,
} from '../../../../api/forumRooms';
import Modal from '../../../atoms/Modal';
import {
  ListPanel,
  ListScroll,
  PageContainer,
} from '../../../atoms/PageLayout';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../atoms/Table';
import { usePageHeader } from '../../../blocks/LayoutHeaderContext';
import ForumRoomForm, { ForumRoomFormValues } from './ForumRoomForm';

const ACCESS_LABELS: Record<ForumRoom['access_mode'], string> = {
  open: 'Open',
  audience: 'Audience',
  restricted: 'Restricted',
};

const defaultFormValues = (): ForumRoomFormValues => ({
  title: '',
  description: '',
  event_group_id: '',
  key: '',
  access_mode: 'open',
  audience_filter: 'none',
  is_active: true,
  allowed_users: [],
});

const roomToFormValues = (room: ForumRoom): ForumRoomFormValues => ({
  title: room.title,
  description: room.description,
  event_group_id: room.event_group_id ?? '',
  key: room.key,
  access_mode: room.access_mode,
  audience_filter: room.audience_filter,
  is_active: room.is_active,
  allowed_users: room.allowed_users ?? [],
});

function Forums() {
  const { data, error, isLoading } = useSWR<ForumRoom[]>(
    ADMIN_FORUM_ROOMS_ENDPOINT,
    fetchForumRooms,
    { revalidateOnFocus: true, revalidateOnMount: true },
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<ForumRoom | null>(null);
  const [formInitialValues, setFormInitialValues] =
    useState<ForumRoomFormValues>(defaultFormValues);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingRoom(null);
    setFormInitialValues(defaultFormValues());
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (room: ForumRoom) => {
    setEditingRoom(room);
    setFormInitialValues(roomToFormValues(room));
    setModalError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRoom(null);
    setModalError(null);
  };

  const handleSave = async (values: ForumRoomFormValues) => {
    if (!values.title.trim()) {
      setModalError('Title is required.');
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    setModalError(null);

    const payload: ForumRoomPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      event_group_id: values.event_group_id.trim() || null,
      ...(editingRoom ? {} : { key: values.key.trim() || undefined }),
      access_mode: values.access_mode,
      audience_filter: values.audience_filter,
      is_active: values.is_active,
      allowed_user_uuids:
        values.access_mode === 'restricted'
          ? values.allowed_users.map(user => user.uuid)
          : [],
    };

    try {
      if (editingRoom) {
        await updateForumRoom(editingRoom.uuid, payload);
      } else {
        await createForumRoom(payload);
      }
      await mutate(ADMIN_FORUM_ROOMS_ENDPOINT);
      setStatusMessage('Forum saved successfully.');
      setModalOpen(false);
      setEditingRoom(null);
    } catch (e: any) {
      setModalError(e?.message || 'Failed to save forum. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  usePageHeader({
    actions: (
      <Button
        appearance={ButtonAppearance.Primary}
        size={ButtonSizes.Small}
        onClick={openCreateModal}
      >
        Create forum
      </Button>
    ),
  });

  return (
    <PageContainer>
      {statusMessage && (
        <StatusMessage type={StatusTypes.Success} visible>
          {statusMessage}
        </StatusMessage>
      )}

      {error && (
        <StatusMessage type={StatusTypes.Error} visible>
          Failed to load forums.
        </StatusMessage>
      )}

      {isLoading ? (
        <Loading size={LoadingSizes.Medium} />
      ) : (
        <ListPanel>
          <ListScroll>
            {!data || data.length === 0 ? (
              <div style={{ padding: '1rem 1.25rem' }}>
                <Text type={TextTypes.Body4}>No forums yet.</Text>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Event group</TableHead>
                    <TableHead>Access</TableHead>
                    <TableHead className="w-28 text-center">Status</TableHead>
                    <TableHead className="w-28 text-center">Threads</TableHead>
                    <TableHead className="w-28 text-center">Replies</TableHead>
                    <TableHead className="w-[5.5rem] text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map(room => (
                    <TableRow key={room.uuid}>
                      <TableCell>
                        <Text type={TextTypes.Body5}>{room.title}</Text>
                      </TableCell>
                      <TableCell>
                        <Text type={TextTypes.Body6}>{room.key}</Text>
                      </TableCell>
                      <TableCell>
                        <Text type={TextTypes.Body6}>
                          {room.event_group_id ?? '—'}
                        </Text>
                      </TableCell>
                      <TableCell>
                        <Tag>{ACCESS_LABELS[room.access_mode]}</Tag>
                      </TableCell>
                      <TableCell className="text-center">
                        <Tag
                          appearance={
                            room.is_active
                              ? TagAppearance.success
                              : TagAppearance.error
                          }
                        >
                          {room.is_active ? 'Active' : 'Inactive'}
                        </Tag>
                      </TableCell>
                      <TableCell className="text-center">
                        {room.thread_count}
                      </TableCell>
                      <TableCell className="text-center">
                        {room.reply_count}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          appearance={ButtonAppearance.Secondary}
                          size={ButtonSizes.Small}
                          onClick={() => openEditModal(room)}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ListScroll>
        </ListPanel>
      )}

      <Modal
        label={editingRoom ? 'Edit forum' : 'Create forum'}
        open={modalOpen}
        onClose={closeModal}
      >
        <ForumRoomForm
          editingRoom={editingRoom}
          saving={saving}
          modalError={modalError}
          initialValues={formInitialValues}
          onCancel={closeModal}
          onSubmit={handleSave}
        />
      </Modal>
    </PageContainer>
  );
}

export default Forums;
