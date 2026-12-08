import { Module } from '@nestjs/common';
import { AuthenticationServiceModule } from './authentication-service.module';
import {
    ChangePasswordController,
    SignInController,
    SignOutController,
} from './primary/controllers';

// Exports the use cases so that AppModule can build the global SessionGuard on ResolveSessionUseCase.
@Module({
    imports: [AuthenticationServiceModule],
    controllers: [
        SignInController,
        SignOutController,
        ChangePasswordController,
    ],
    exports: [AuthenticationServiceModule],
})
export class AuthenticationModule {}
