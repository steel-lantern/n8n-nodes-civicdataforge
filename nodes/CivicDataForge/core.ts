export const APIFY_BASE = 'https://api.apify.com/v2/acts';

export interface Product {
	/** Apify's permanent id, so a changed product address cannot break a workflow. */
	actorId: string;
	name: string;
	description: string;
	/** The input field that limits the rows, or '' where the list you send decides. */
	limitField: string;
	example: string;
}

export const PRODUCTS: Record<string, Product> = {
	buildingPermits: {
		actorId: '18hyegDfTBICzushC',
		name: 'Building Permits',
		description: 'New permits with contractor, project value, trade and address',
		limitField: 'maxResults',
		example: '{"cities": ["austin"], "trades": ["Roofing"], "stage": "issued", "issuedWithinDays": 30, "contact": "phone"}',
	},
	childCare: {
		actorId: 'DDy9hjKyAsSXiGG8E',
		name: 'Child Care Centers',
		description: 'License files of 15 states',
		limitField: 'maxRecords',
		example: '{"states": ["NJ"], "careType": "centers", "contact": "both"}',
	},
	contractorLicenses: {
		actorId: '0PasYNnYX2j6a6eaj',
		name: 'Contractor Licenses',
		description: 'Check licenses in 14 states and New York City, or list licensed contractors',
		limitField: 'maxResults',
		example: '{"licenseState": "CA", "jurisdictions": ["ca_cslb"], "coverageEndsWithinDays": 30, "requirePhoneOrEmail": true}',
	},
	distressedProperty: {
		actorId: '5Ne1jNQCukLW4offn',
		name: 'Distressed Property',
		description: 'Unpaid tax, foreclosure, vacant and code violation records with the owner',
		limitField: 'maxRows',
		example: '{"list": "distressed", "cities": ["cleveland"], "onlyWithOwner": true}',
	},
	epaFacilities: {
		actorId: '8KrgJjVYCfBmDtdlB',
		name: 'EPA Facilities',
		description: 'Violations, penalties and inspections',
		limitField: 'maxFacilities',
		example: '{"searchStates": ["TX"], "penaltyWithinDays": 365, "minPenaltiesUsd": 10000, "sortBy": "latest_penalty"}',
	},
	floridaRentals: {
		actorId: 'DcVHAhDzE2eVnmHMg',
		name: 'Florida Vacation Rental Licenses',
		description: 'State licenses joined to county tax rolls',
		limitField: 'maxRecords',
		example: '{"county": "Osceola", "status": "current", "contact": "phone"}',
	},
	governmentBids: {
		actorId: 'dRzaf5qOch8UFqyst',
		name: 'Government Contracts and Bids',
		description: 'SAM.gov, state, city and school bids, and federal grants',
		limitField: 'maxResults',
		example: '{"keyword": "cybersecurity", "source": "all"}',
	},
	healthcareExclusions: {
		actorId: 'tjDCKBrcuGaVcf62A',
		name: 'Healthcare Exclusions',
		description: 'Names against the OIG and New York Medicaid lists. A person must review each match',
		limitField: '',
		example: '{"mode": "screen", "names": "1 Best Care Inc", "stateLists": ["ny"]}',
	},
	nycFilmPermits: {
		actorId: 'ImmRrE4Msebkpm1KZ',
		name: 'New York City Film Permits',
		description: 'Shoots by borough, ZIP, street and date',
		limitField: 'maxRecords',
		example: '{"boroughs": ["Manhattan"], "categories": ["Film"]}',
	},
	restaurants: {
		actorId: 'bBZtR2jMMwiavqSBk',
		name: 'Restaurants',
		description: 'New openings and failed health inspections',
		limitField: 'maxRows',
		example: '{"list": "new", "cities": ["florida"], "days": 30}',
	},
	sanctionsCheck: {
		actorId: 'c8kc65IZxqSTdCrRD',
		name: 'Sanctions Check',
		description: 'Names against US, UK and EU lists. A person must review each match',
		limitField: '',
		example: '{"names": "Huawei Technologies", "lists": ["us", "uk", "eu", "un"]}',
	},
	shortTermRentals: {
		actorId: 'NJbyqWXpegfaImequ',
		name: 'Short-Term Rental Permits',
		description: 'Rental owners and managers from official permit lists',
		limitField: 'maxLeads',
		example: '{"outputMode": "host_leads", "hostCities": ["Orlando, FL"], "hostContact": "email"}',
	},
	texasChildCare: {
		actorId: 'RgxfuTacueSbESAJL',
		name: 'Texas Child Care',
		description: 'Licensed operations with contacts and inspections',
		limitField: 'maxRecords',
		example: '{"city": "Houston", "operationType": "centers", "contact": "phone"}',
	},
	truckingCompanies: {
		actorId: 'UdKps4KmHts85rUGK',
		name: 'Trucking Companies and Brokers',
		description: 'Check carriers by USDOT, MC number or name, or list them by insurance and license events',
		limitField: 'maxResults',
		example: '{"mode": "insurance_renewals", "states": ["TX", "FL"]}',
	},
	westHollywoodFilmPermits: {
		actorId: 'f4Id11WUxHCDYsUmr',
		name: 'West Hollywood Film Permits',
		description: 'Productions with company, date and street',
		limitField: 'maxRecords',
		example: '{}',
	},
};

export interface ActorRequestPlan {
	url: string;
	timeoutMs: number;
	body: Record<string, unknown>;
}

export class ValidationFailure extends Error {
	readonly code: string;

	constructor(code: string, message?: string) {
		super(message ?? code);
		this.code = code;
	}
}

function parseFilters(raw: unknown): Record<string, unknown> {
	const wrong = () => new ValidationFailure('FILTERS_NOT_JSON', 'Filters must be a valid JSON object, for example {"states": ["TX"]}.');
	let value: unknown = raw;
	if (typeof raw === 'string') {
		try {
			value = raw.trim() ? JSON.parse(raw) : {};
		} catch {
			throw wrong();
		}
	}
	if (!value || typeof value !== 'object' || Array.isArray(value)) throw wrong();
	return { ...(value as Record<string, unknown>) };
}

export function buildActorPlan(productKey: string, filters: unknown, limit: unknown, maxSpendUsd: unknown): ActorRequestPlan {
	const product = Object.prototype.hasOwnProperty.call(PRODUCTS, productKey) ? PRODUCTS[productKey] : undefined;
	if (!product) throw new ValidationFailure('UNKNOWN_PRODUCT', `CivicDataForge has no product "${productKey}".`);
	const body = parseFilters(filters);
	if (product.limitField) {
		const rows = Number(limit);
		if (!Number.isInteger(rows) || rows < 1) throw new ValidationFailure('BAD_LIMIT', 'Limit must be a whole number of 1 or more.');
		body[product.limitField] = rows;
	}
	// 0 means no extra limit: Limit already sets how many results are bought.
	const spend = Number(maxSpendUsd ?? 0);
	if (!Number.isFinite(spend) || spend < 0) throw new ValidationFailure('BAD_SPENDING_LIMIT', 'Spending Limit must be 0 or more US dollars.');
	return {
		url: `${APIFY_BASE}/${product.actorId}/run-sync-get-dataset-items?timeout=280${spend ? `&maxTotalChargeUsd=${spend}` : ''}`,
		timeoutMs: 295_000,
		body,
	};
}

export function normalizeDatasetItems(response: unknown): Array<Record<string, unknown>> {
	if (Array.isArray(response)) {
		return response.map((item) =>
			item && typeof item === 'object' && !Array.isArray(item)
				? (item as Record<string, unknown>)
				: { value: item },
		);
	}
	if (response && typeof response === 'object') {
		return [response as Record<string, unknown>];
	}
	return [];
}
