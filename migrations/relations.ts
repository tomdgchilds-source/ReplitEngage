import { relations } from "drizzle-orm/relations";
import { users, impactCalculations, quoteRequests, quoteRequestItems, userDiscountSelections, discountOptions, userServiceSelections, serviceCareOptions, cartItems, orders } from "./schema";

export const impactCalculationsRelations = relations(impactCalculations, ({one, many}) => ({
	user: one(users, {
		fields: [impactCalculations.userId],
		references: [users.id]
	}),
	cartItems: many(cartItems),
	orders: many(orders),
}));

export const usersRelations = relations(users, ({many}) => ({
	impactCalculations: many(impactCalculations),
	userDiscountSelections: many(userDiscountSelections),
	userServiceSelections: many(userServiceSelections),
	orders: many(orders),
}));

export const quoteRequestItemsRelations = relations(quoteRequestItems, ({one}) => ({
	quoteRequest: one(quoteRequests, {
		fields: [quoteRequestItems.quoteRequestId],
		references: [quoteRequests.id]
	}),
}));

export const quoteRequestsRelations = relations(quoteRequests, ({many}) => ({
	quoteRequestItems: many(quoteRequestItems),
}));

export const userDiscountSelectionsRelations = relations(userDiscountSelections, ({one}) => ({
	user: one(users, {
		fields: [userDiscountSelections.userId],
		references: [users.id]
	}),
	discountOption: one(discountOptions, {
		fields: [userDiscountSelections.discountOptionId],
		references: [discountOptions.id]
	}),
}));

export const discountOptionsRelations = relations(discountOptions, ({many}) => ({
	userDiscountSelections: many(userDiscountSelections),
}));

export const userServiceSelectionsRelations = relations(userServiceSelections, ({one}) => ({
	user: one(users, {
		fields: [userServiceSelections.userId],
		references: [users.id]
	}),
	serviceCareOption: one(serviceCareOptions, {
		fields: [userServiceSelections.serviceOptionId],
		references: [serviceCareOptions.id]
	}),
}));

export const serviceCareOptionsRelations = relations(serviceCareOptions, ({many}) => ({
	userServiceSelections: many(userServiceSelections),
}));

export const cartItemsRelations = relations(cartItems, ({one}) => ({
	impactCalculation: one(impactCalculations, {
		fields: [cartItems.impactCalculationId],
		references: [impactCalculations.id]
	}),
}));

export const ordersRelations = relations(orders, ({one}) => ({
	user: one(users, {
		fields: [orders.userId],
		references: [users.id]
	}),
	impactCalculation: one(impactCalculations, {
		fields: [orders.impactCalculationId],
		references: [impactCalculations.id]
	}),
}));