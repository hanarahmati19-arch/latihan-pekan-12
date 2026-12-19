import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import type { Book } from './book.entity.js';
import type { User } from './user.entity.js';

export type LoanStatus = 'Dipinjam' | 'Dikembalikan';

@Entity({ name: 'loans' })
export class Loan {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int', name: 'book_id' })
    book_id: number;

    @Column({ type: 'int', name: 'user_id' })
    user_id: number;

    @Column({ type: 'date' })
    tanggal_pinjam: string;

    @Column({ type: 'date', nullable: true })
    tanggal_kembali: string | null;

    @Column({
        type: 'enum',
        enum: ['Dipinjam', 'Dikembalikan'],
        default: 'Dipinjam',
    })
    status: LoanStatus;

    @CreateDateColumn({ type: 'datetime', name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
    updated_at: Date;

    @ManyToOne('Book', (book: Book) => book.loans, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'book_id' })
    book: Book;

    @ManyToOne('User', (user: User) => user.loans, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;
}
