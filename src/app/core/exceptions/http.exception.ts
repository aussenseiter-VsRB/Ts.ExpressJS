export class HttpException extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly message: string,
    public readonly error: string = 'Error',
  ) {
    super(message);
    this.name = 'HttpException';
  }
}

export class BadRequestException extends HttpException {
  constructor(message = 'Bad Request') {
    super(400, message, 'Bad Request');
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized') {
    super(401, message, 'Unauthorized');
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden') {
    super(403, message, 'Forbidden');
  }
}

export class NotFoundException extends HttpException {
  constructor(message = 'Not Found') {
    super(404, message, 'Not Found');
  }
}

export class ConflictException extends HttpException {
  constructor(message = 'Conflict') {
    super(409, message, 'Conflict');
  }
}

export class InternalServerErrorException extends HttpException {
  constructor(message = 'Internal Server Error') {
    super(500, message, 'Internal Server Error');
  }
}
