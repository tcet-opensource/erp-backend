import {
  createNotification,
  deleteNotificationById,
  listNotifications,
  updateNotificationById,
} from "#services/notification";
import { logger } from "#util";
import { isEntityIdValid } from "#middleware/entityIdValidation";
import User from "#models/user";

const objectIdPattern = /^[\da-f]{24}$/i;

async function areUserIdsValid(ids) {
  const userIds = Array.isArray(ids) ? ids : [ids];
  if (
    !userIds.every((id) => typeof id === "string" && objectIdPattern.test(id))
  ) {
    return false;
  }

  const uniqueUserIds = [...new Set(userIds.map((id) => id.toLowerCase()))];
  return uniqueUserIds.length === 0 || isEntityIdValid(uniqueUserIds, User);
}

async function addNotification(req, res) {
  const { data, title, type, from, filter } = req.body;
  try {
    const isFromValid =
      typeof from === "string" && (await areUserIdsValid(from));
    const isFilterValid =
      filter === undefined ||
      filter === null ||
      (await areUserIdsValid(filter));

    if (!isFromValid || !isFilterValid) {
      return res.status(400).json({ error: "Invalid ID(s)" });
    }

    const newNotification = await createNotification({
      data,
      title,
      type,
      from,
      filter,
    });
    return res.json({
      res: `Added notification with ID: ${newNotification.id}`,
      id: newNotification.id,
    });
  } catch (error) {
    logger.error("Error while inserting", error);
    return res.status(500).json({ error: "Error while inserting in DB" });
  }
}

async function updateNotification(req, res) {
  const { id } = req.params;
  const { ...data } = req.body;
  try {
    await updateNotificationById(id, data);
    res.json({ res: `Updated notification with ID: ${id}` });
  } catch (error) {
    logger.error("Error while updating", error);
    res.status(500);
    res.json({ error: "Error while updating in DB" });
  }
}

async function getNotifications(req, res) {
  const filter = req.body;
  const { limit, page } = req.query;
  const notificationList = await listNotifications(filter, limit, page);
  res.json({ res: notificationList });
}

async function deleteNotification(req, res) {
  const { id } = req.params;
  try {
    await deleteNotificationById(id);
    res.json({ res: `Deleted notification with ID: ${id}` });
  } catch (error) {
    logger.error("Error while deleting", error);
    res.status(500).json({ error: "Error while deleting from DB" });
  }
}

export default {
  addNotification,
  deleteNotification,
  getNotifications,
  updateNotification,
};
