import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import type { Loan } from './loan.entity.js';

@Entity({ name: 'books' })
export class Book {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 255 })
    judul: string;

    @Column({ type: 'varchar', length: 255 })
    penulis: string;

    @Column({ type: 'varchar', length: 255 })
    penerbit: string;

    @Column({ type: 'smallint', unsigned: true })
    tahun_terbit: number;

    @Column({ type: 'int', unsigned: true })
    stok: number;

    @Column({ type: 'varchar', length: 255, nullable: true })
    cover: string | null;

    @CreateDateColumn({ type: 'datetime', name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
    updated_at: Date;

    @OneToMany('Loan', (loan: Loan) => loan.book)
    loans: Loan[];
}
