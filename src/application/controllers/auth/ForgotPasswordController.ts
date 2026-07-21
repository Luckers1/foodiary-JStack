import { Schema } from '@kernel/decorators/Schema';

import { Controller } from '@application/contracts/Controller';
import { BadRequest } from '@application/errors/http/BadRequest';
import { ForgotPasswordUseCase } from '@application/usecases/auth/ForgotPasswordUseCase';
import { Injectable } from '@kernel/decorators/Injectable';
import { ForgotPasswordBody, forgotPasswordSchema } from './schemas/forgotPasswordSchema';

@Injectable()
@Schema(forgotPasswordSchema)
export class ForgotPasswordController extends Controller<'public', ForgotPasswordController.Response> {
  constructor(private readonly forgotPasswordUSeCase: ForgotPasswordUseCase) {
    super();

  }
  protected override async handle({ body }: Controller.Request<'public', ForgotPasswordBody>): Promise<Controller.Response<ForgotPasswordController.Response>> {
    try {
      const { email } = body;
      await this.forgotPasswordUSeCase.execute({
        email,
      });

      return {
        statusCode: 204,
      };
    } catch {
      throw new BadRequest('Failed. Try Again.');
    }
  }
}

export namespace ForgotPasswordController {
  export type Response = null;
}
