import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { buildActorPlan, normalizeDatasetItems, PRODUCTS } from './core';

const productKeys = Object.keys(PRODUCTS);

// One Filters field per product, so each opens with an example that works for it.
const filterFields: INodeProperties[] = [
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"cities": ["austin"], "trades": ["Roofing"], "stage": "issued", "issuedWithinDays": 30, "contact": "phone"}',
		displayOptions: { show: { product: ['buildingPermits'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"states": ["NJ"], "careType": "centers", "contact": "both"}',
		displayOptions: { show: { product: ['childCare'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"licenseState": "CA", "jurisdictions": ["ca_cslb"], "coverageEndsWithinDays": 30, "requirePhoneOrEmail": true}',
		displayOptions: { show: { product: ['contractorLicenses'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"list": "distressed", "cities": ["cleveland"], "onlyWithOwner": true}',
		displayOptions: { show: { product: ['distressedProperty'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"searchStates": ["TX"], "penaltyWithinDays": 365, "minPenaltiesUsd": 10000, "sortBy": "latest_penalty"}',
		displayOptions: { show: { product: ['epaFacilities'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"county": "Osceola", "status": "current", "contact": "phone"}',
		displayOptions: { show: { product: ['floridaRentals'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"keyword": "cybersecurity", "source": "all"}',
		displayOptions: { show: { product: ['governmentBids'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"mode": "screen", "names": "1 Best Care Inc", "stateLists": ["ny"]}',
		displayOptions: { show: { product: ['healthcareExclusions'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"boroughs": ["Manhattan"], "categories": ["Film"]}',
		displayOptions: { show: { product: ['nycFilmPermits'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"list": "new", "cities": ["florida"], "days": 30}',
		displayOptions: { show: { product: ['restaurants'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"names": "Huawei Technologies", "lists": ["us", "uk", "eu", "un"]}',
		displayOptions: { show: { product: ['sanctionsCheck'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"outputMode": "host_leads", "hostCities": ["Orlando, FL"], "hostContact": "email"}',
		displayOptions: { show: { product: ['shortTermRentals'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"city": "Houston", "operationType": "centers", "contact": "phone"}',
		displayOptions: { show: { product: ['texasChildCare'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{"mode": "insurance_renewals", "states": ["TX", "FL"]}',
		displayOptions: { show: { product: ['truckingCompanies'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'json',
		default: '{}',
		displayOptions: { show: { product: ['westHollywoodFilmPermits'] } },
		description: "The product's own input as JSON. Its Input page on Apify lists every field.",
	},
];

export class CivicDataForge implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'CivicDataForge',
		name: 'civicDataForge',
		icon: { light: 'file:cdf.svg', dark: 'file:cdf.svg' },
		group: ['transform'],
		version: [1, 2],
		defaultVersion: 2,
		subtitle: '={{$parameter["product"]}}',
		description:
			'Get official US government records: contractors, trucking, permits, bids, property, inspections and sanctions lists',
		defaults: {
			name: 'CivicDataForge',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'civicDataForgeApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Product',
				name: 'product',
				type: 'options',
				noDataExpression: true,
				default: 'buildingPermits',
				options: productKeys.map((key) => ({
					name: PRODUCTS[key].name,
					value: key,
					description: PRODUCTS[key].description,
				})),
			},
			...filterFields,
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				displayOptions: { show: { product: productKeys.filter((key) => PRODUCTS[key].limitField) } },
				description: 'Max number of results to return',
			},
			{
				displayName: 'Spending Limit (USD)',
				name: 'maxSpendUsd',
				type: 'number',
				typeOptions: { minValue: 0, numberPrecision: 2 },
				default: 0,
				description: 'Optional. The most one run may charge to your Apify account. Leave it at 0 for no extra limit: Limit already sets how many results you buy. Each input item starts its own run.',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				// Steps saved before 0.3.0 name products that are gone. Never start a different one in their place.
				if (this.getNode().typeVersion < 2) {
					throw new NodeOperationError(
						this.getNode(),
						'This step was made with an older CivicDataForge node, and its product is gone. Delete it, add the CivicDataForge node again and pick a product. Nothing was charged.',
						{ itemIndex: i },
					);
				}
				const plan = buildActorPlan(
					this.getNodeParameter('product', i) as string,
					this.getNodeParameter('filters', i, '{}'),
					this.getNodeParameter('limit', i, 50),
					this.getNodeParameter('maxSpendUsd', i, 0),
				);
				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'civicDataForgeApi',
					{
						method: 'POST',
						url: plan.url,
						body: plan.body,
						json: true,
						timeout: plan.timeoutMs,
					},
				);

				const rows = normalizeDatasetItems(response);
				for (const row of rows) {
					returnData.push({
						json: row as IDataObject,
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				const message = error instanceof Error ? error.message : 'CivicDataForge request failed';
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeOperationError(this.getNode(), message, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
