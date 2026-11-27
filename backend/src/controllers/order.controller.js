import { orderService } from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const orderController = {
  createOrder: asyncHandler(async (req, res) => {
    const order = await orderService.createDirectGigOrder(req.user.id, req.body);
    return sendSuccess(res, 201, 'Direct gig order created successfully.', order);
  }),

  listOrders: asyncHandler(async (req, res) => {
    const { items, meta } = await orderService.listMyOrders(req.user, req.query);
    return sendSuccess(res, 200, 'Orders fetched successfully.', items, meta);
  }),

  getOrderById: asyncHandler(async (req, res) => {
    const order = await orderService.getOrderById(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Order fetched successfully.', order);
  }),

  acceptOrder: asyncHandler(async (req, res) => {
    const order = await orderService.acceptOrder(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Order accepted and marked IN_PROGRESS.', order);
  }),

  deliverOrder: asyncHandler(async (req, res) => {
    const order = await orderService.deliverOrder(
      req.params.id,
      req.user.id,
      req.file,
      req.body.deliveryNote
    );
    return sendSuccess(res, 200, 'Deliverable uploaded and order marked DELIVERED.', order);
  }),

  getDeliverableUrl: asyncHandler(async (req, res) => {
    const result = await orderService.getDeliverableDownloadUrl(req.params.id, req.user.id);
    return sendSuccess(
      res,
      200,
      'Short-lived signed deliverable download URL generated.',
      result
    );
  }),

  downloadLocalDeliverable: asyncHandler(async (req, res) => {
    const { filePath, filename } = await orderService.resolveLocalDeliverableDownload(
      req.params.id,
      req.query
    );
    return res.download(filePath, filename);
  }),

  completeOrder: asyncHandler(async (req, res) => {
    const order = await orderService.completeOrder(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Order marked COMPLETED.', order);
  }),

  cancelOrder: asyncHandler(async (req, res) => {
    const order = await orderService.cancelOrder(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Order cancelled successfully.', order);
  }),
};
