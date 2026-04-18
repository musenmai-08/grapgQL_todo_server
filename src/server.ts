import { PrismaClient } from "@prisma/client";
import { ApolloServer, gql } from "apollo-server";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

type Context = {
	prisma: PrismaClient;
};

const typeDefs = gql`
	type Todo {
		id: ID!
		title: String!
		completed: Boolean!
	}

	type Query {
		getTodos: [Todo!]!
	}

	type Mutation {
		addTodo(title: String!): Todo!
		updateTodo(id: ID!, completed: Boolean!): Todo!
		deleteTodo(id: ID!): Todo!
	}
`;

const resolvers = {
	// 記事では非同期関数になっていたが、なくても成立するため省略
	// 戻り値がPromiseの場合、Apollo Serverが自動で.then()で待機してくれる
	// https://graphql.org/learn/execution/#asynchronous-resolvers
	// Query: {
	// 	getTodos: (_: unknown, args: any, context: Context) => {
	// 		return context.prisma.todo.findMany();
	// 	},
	// },
	Query: {
		getTodos: async (_: unknown, args: any, context: Context) => {
			return await context.prisma.todo.findMany();
		},
	},
	Mutation: {
		addTodo: (_: unknown, { title }: { title: string }, context: Context) => {
			return context.prisma.todo.create({
				data: {
					title,
					completed: false,
				},
			});
		},
		updateTodo: (
			_: unknown,
			{ id, completed }: { id: string; completed: boolean },
			context: Context,
		) => {
			return context.prisma.todo.update({
				where: { id },
				data: {
					id,
					completed,
				},
			});
		},
		deleteTodo: (_: unknown, { id }: { id: string }, context: Context) => {
			return context.prisma.todo.delete({
				where: { id },
			});
		},
	},
};

const server = new ApolloServer({
	typeDefs,
	resolvers,
	context: () => ({ prisma }),
});

server.listen().then(({ url }) => {
	console.log(`Server ready at ${url}`);
});
