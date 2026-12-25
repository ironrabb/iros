import 'reflect-metadata';
import * as assert from 'node:assert';
import * as bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import ApartmentSchema from './schemas/Apartment.model';
import LayoutSchema from './schemas/Layout.model';
import MemberSchema from './schemas/Member.model';
import { ApartmentStatus } from './libs/enums/apartment.enum';
import { RoomType } from './libs/enums/layout.enum';
import { MemberType } from './libs/enums/member.enum';

const FLOORS = 20;
const PRICE_PER_SQUARE = 8_000_000;
const BUILDING_WIDTH = 24;
const BUILDING_DEPTH = 18;

const { LIVING_ROOM, BEDROOM, KITCHEN, BATHROOM, HALL } = RoomType;
type Room = [type: RoomType, x: number, z: number, width: number, depth: number];

// One layout per position on the floor: A is x01, B is x02, C is x03, D is x04.
// x and z are its first corner, measured from the middle of the building. Turned layouts face the front.
const layouts: {
	name: string;
	x: number;
	z: number;
	turned: boolean;
	width: number;
	depth: number;
	rooms: Room[];
}[] = [
	{
		name: 'A',
		x: 6,
		z: -9,
		turned: false,
		width: 6,
		depth: 6,
		rooms: [
			[LIVING_ROOM, 0, 0, 4, 4],
			[KITCHEN, 4, 0, 2, 4],
			[BATHROOM, 0, 4, 2, 2],
			[HALL, 2, 4, 4, 2],
		],
	},
	{
		name: 'B',
		x: -12,
		z: -9,
		turned: false,
		width: 9,
		depth: 7,
		rooms: [
			[LIVING_ROOM, 0, 0, 5, 4],
			[BEDROOM, 5, 0, 4, 4],
			[KITCHEN, 0, 4, 3, 3],
			[HALL, 3, 4, 4, 3],
			[BATHROOM, 7, 4, 2, 3],
		],
	},
	{
		name: 'C',
		x: 12,
		z: 9,
		turned: true,
		width: 12,
		depth: 7,
		rooms: [
			[LIVING_ROOM, 0, 0, 5, 4],
			[BEDROOM, 5, 0, 4, 4],
			[BEDROOM, 9, 0, 3, 4],
			[KITCHEN, 0, 4, 4, 3],
			[HALL, 4, 4, 6, 3],
			[BATHROOM, 10, 4, 2, 3],
		],
	},
	{
		name: 'D',
		x: 0,
		z: 9,
		turned: true,
		width: 12,
		depth: 9,
		rooms: [
			[LIVING_ROOM, 0, 0, 5, 5],
			[BEDROOM, 5, 0, 3, 5],
			[BEDROOM, 8, 0, 4, 5],
			[KITCHEN, 0, 5, 4, 4],
			[HALL, 4, 5, 5, 2],
			[HALL, 6, 7, 3, 2],
			[BATHROOM, 4, 7, 2, 2],
			[BEDROOM, 9, 5, 3, 4],
		],
	},
];

// Rooms must fill the layout exactly, otherwise the 3D scene gets gaps or crossing walls
for (const { name, width, depth, rooms } of layouts) {
	const area = rooms.reduce((sum, [, , , w, d]) => sum + w * d, 0);
	assert.equal(area, width * depth, `Layout ${name}: rooms do not fill it`);
	rooms.forEach(([, x, z, w, d], i) => {
		assert.ok(x >= 0 && z >= 0 && x + w <= width && z + d <= depth, `Layout ${name}: room ${i} is outside`);
		for (const [, x2, z2, w2, d2] of rooms.slice(i + 1)) {
			assert.ok(x + w <= x2 || x2 + w2 <= x || z + d <= z2 || z2 + d2 <= z, `Layout ${name}: room ${i} overlaps`);
		}
		// Rooms are entered from the hall, so each one needs a common wall of at least a metre with it
		const hasDoor = rooms.some(([type, x2, z2, w2, d2]) => {
			const commonX = Math.min(x + w, x2 + w2) - Math.max(x, x2);
			const commonZ = Math.min(z + d, z2 + d2) - Math.max(z, z2);
			return type === HALL && ((commonX === 0 && commonZ >= 1) || (commonZ === 0 && commonX >= 1));
		});
		assert.ok(rooms[i][0] === HALL || hasDoor, `Layout ${name}: room ${i} has no way to the hall`);
	});
}

// Apartments must stay inside the building and must not cover each other
const places = layouts.map(({ name, x, z, turned, width, depth }) => ({
	name,
	left: turned ? x - width : x,
	right: turned ? x : x + width,
	back: turned ? z - depth : z,
	front: turned ? z : z + depth,
}));
places.forEach(({ name, left, right, back, front }, i) => {
	const isInside = Math.max(-left, right) <= BUILDING_WIDTH / 2 && Math.max(-back, front) <= BUILDING_DEPTH / 2;
	assert.ok(isInside, `Layout ${name}: outside the building`);
	for (const other of places.slice(i + 1)) {
		const isApart = right <= other.left || other.right <= left || front <= other.back || other.front <= back;
		assert.ok(isApart, `Layouts ${name} and ${other.name} overlap`);
	}
});

const demoStatus = (index: number): ApartmentStatus => {
	if (index % 7 === 0) return ApartmentStatus.SOLD;
	if (index % 5 === 0) return ApartmentStatus.RESERVED;
	return ApartmentStatus.AVAILABLE;
};

async function seedAdmin() {
	const { ADMIN_NICK, ADMIN_PASSWORD } = process.env;
	if (!ADMIN_NICK || !ADMIN_PASSWORD) return console.log('Admin skipped: set ADMIN_NICK and ADMIN_PASSWORD in .env');
	assert.ok(ADMIN_PASSWORD.length >= 8, 'ADMIN_PASSWORD must have at least 8 characters');

	const memberModel = mongoose.model('Member', MemberSchema);
	await memberModel.init();
	const memberPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
	const { upsertedCount } = await memberModel.updateOne(
		{ memberNick: ADMIN_NICK },
		{ $setOnInsert: { memberPassword, memberType: MemberType.ADMIN } },
		{ upsert: true },
	);
	console.log(upsertedCount ? `Admin created: ${ADMIN_NICK}` : `Admin already exists: ${ADMIN_NICK}`);
}

// Layouts are edited only in this file, so they are updated on every run.
// $setOnInsert: apartments and the admin are only added when missing, edited data is never overwritten.
async function seed() {
	await mongoose.connect(process.env.NODE_ENV === 'production' ? process.env.MONGO_PROD : process.env.MONGO_DEV);
	const layoutModel = mongoose.model('Layout', LayoutSchema);
	const apartmentModel = mongoose.model('Apartment', ApartmentSchema);
	await Promise.all([layoutModel.init(), apartmentModel.init()]);

	for (const [position, { name, x, z, turned, width, depth, rooms }] of layouts.entries()) {
		const layout = await layoutModel.findOneAndUpdate(
			{ layoutName: name },
			{
				$set: {
					layoutX: x,
					layoutZ: z,
					layoutTurned: turned,
					layoutWidth: width,
					layoutDepth: depth,
					layoutSquare: width * depth,
					layoutBedrooms: rooms.filter(([type]) => type === BEDROOM).length,
					layoutRooms: rooms.map(([roomType, x, z, w, d]) => ({ roomType, x, z, width: w, depth: d })),
				},
			},
			{ upsert: true, new: true },
		);

		for (let floor = 1; floor <= FLOORS; floor++) {
			await apartmentModel.updateOne(
				{ apartmentNumber: floor * 100 + position + 1 },
				{
					$setOnInsert: {
						apartmentFloor: floor,
						// 1% more per floor, rounded to a million won
						apartmentPrice: Math.round((width * depth * PRICE_PER_SQUARE * (1 + floor / 100)) / 1e6) * 1e6,
						apartmentStatus: demoStatus((floor - 1) * layouts.length + position + 1),
						layoutId: layout._id,
					},
				},
				{ upsert: true },
			);
		}
	}
	console.log(`Layouts: ${await layoutModel.countDocuments()}, apartments: ${await apartmentModel.countDocuments()}`);
	await seedAdmin();
}

seed()
	.catch((err) => {
		console.error('Seed failed:', err.message);
		process.exitCode = 1;
	})
	.finally(() => mongoose.disconnect());
