# Backend Documentation

## How the Backend Works

### Architecture
- **Framework**: NestJS (Node.js framework)
- **Database**: TypeORM with support for MySQL/PostgreSQL
- **Authentication**: JWT-based with access and refresh tokens
- **Security**: Role-based access control (RBAC) with guards
- **Structure**: Modular architecture with separate modules for each feature

### Core Modules
1. **Auth Module**: Handles user registration, login, and JWT token management
2. **Users Module**: User profile management and CRUD operations
3. **Transactions Module**: Income/expense tracking with analytics
4. **Budgets Module**: Budget creation, tracking, and reporting
5. **Financial Goals Module**: Savings goal setting and progress tracking
6. **Groups Module**: Group creation and member management
7. **Group Expenses Module**: Shared expense tracking and splitting
8. **Accounts Module**: Bank account management
9. **Categories Module**: Transaction categorization
10. **Notifications Module**: User notifications system

### Key Features

#### Authentication & Security
- User registration with email/password
- JWT authentication with access and refresh tokens
- Role-based access control (SYSTEM_ADMIN, USER)
- Password hashing with bcrypt
- Protected routes with guards

#### User Management
- Complete user profile CRUD operations
- Email uniqueness validation
- Password updates with hashing
- Profile picture and timezone settings

#### Transaction Management
- Income and expense tracking
- Multi-account support (bank, credit card, etc.)
- Category-based organization
- Date-based filtering and analytics

#### Analytics & Reporting
- Spending by category analysis
- Income vs expense trends
- Monthly comparison reports
- Cash flow analysis
- Net worth calculation
- Dashboard summaries

#### Budgeting System
- Category-based budget limits
- Budget vs actual spending reports
- Budget rollover functionality
- Time-period based budgets (monthly, yearly)

#### Financial Goals
- Goal creation with target amounts and deadlines
- Progress tracking and allocation
- Goal achievement statistics
- Fund allocation to specific goals

#### Group Features
- Create and manage expense-sharing groups
- Add/remove group members with roles
- Split expenses among group members
- Track settlement status
- Automated notifications for group activities

## What the Backend Can Achieve

### Personal Finance Management
- Complete tracking of all financial transactions
- Budget monitoring and alerts
- Savings goal progress tracking
- Financial analytics and insights
- Multi-account balance management

### Group Expense Sharing
- Fair expense splitting among friends/family
- Settlement tracking and reminders
- Group activity history
- Export capabilities for shared expenses

### Data Security & Privacy
- Secure user authentication
- Encrypted password storage
- Role-based data access
- User-specific data isolation

### Scalability & Performance
- Modular architecture for easy expansion
- Database optimization with TypeORM
- Efficient query structures
- RESTful API design

## Frontend Integration

### API Structure
The backend provides RESTful APIs organized by feature:

#### Authentication Endpoints
```
POST /auth/signup - User registration
POST /auth/signin - User login
```

#### User Management
```
GET /users - Get user profile
PATCH /users/:id - Update user profile
DELETE /users/:id - Delete user account
```

#### Transactions
```
GET /analytics/spending-by-category - Category spending analysis
GET /analytics/income-expense-trends - Trend analysis
GET /analytics/dashboard-summary/:userId - Dashboard data
```

#### Budgets
```
POST /budgets - Create budget
GET /budgets - List user budgets
GET /budgets/vs-actual - Budget vs actual report
POST /budgets/rollover - Rollover budgets
```

#### Financial Goals
```
POST /financial-goals - Create savings goal
GET /financial-goals - List goals
GET /financial-goals/statistics - Goal statistics
PATCH /financial-goals/:id/allocate - Allocate funds to goal
```

#### Group Expenses
```
POST /groups/:groupId/expenses - Create group expense
GET /groups/:groupId/expenses - List group expenses
GET /groups/:groupId/expenses/export - Export to CSV
```

### Frontend Implementation Suggestions

#### Dashboard
- Display key metrics: net worth, monthly spending, budget status
- Charts for spending trends and category breakdowns
- Recent transactions list
- Goal progress indicators

#### Transaction Management
- Form for adding income/expenses
- Category selection dropdown
- Date picker and amount input
- Account selection for multi-account users

#### Budget Planning
- Budget creation form with category selection
- Budget vs actual progress bars
- Monthly budget calendar view
- Budget rollover confirmation dialogs

#### Goal Tracking
- Goal creation wizard with target amount and deadline
- Progress visualization with charts
- Fund allocation interface
- Goal achievement celebrations

#### Group Features
- Group creation and member invitation
- Expense splitting calculator
- Settlement status tracking
- Group activity timeline

### Technology Stack Recommendations
- **Frontend Framework**: React, Vue.js, or Angular
- **State Management**: Redux, Vuex, or Context API
- **HTTP Client**: Axios or Fetch API
- **Charts**: Chart.js, D3.js, or Recharts
- **UI Library**: Material-UI, Ant Design, or Bootstrap
- **Date Handling**: date-fns or moment.js
### CORS Configuration (Important for Development)

When running frontend and backend on different ports during development, you need to configure CORS properly. Add this to your NestJS main.ts file:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for development
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:3000'], // Add your frontend URLs
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type', 
      'Authorization', 
      'X-App-Version', 
      'X-Environment'
    ],
    credentials: true,
  });
  
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3002);
}
bootstrap();
```



### Security Considerations
- Store JWT tokens securely (localStorage with httpOnly cookies for refresh tokens)
- Implement token refresh logic
- Handle authentication errors gracefully
- Validate all user inputs on frontend
- Use HTTPS in production

This backend provides a solid foundation for a comprehensive personal finance application with both individual and group financial management capabilities.